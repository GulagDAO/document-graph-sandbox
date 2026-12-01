import { useEffect, useRef, useState } from 'react';
import { useGetGraphNodes, useGetAllRelationships, useAddRelationship, useDeleteRelationship } from '../hooks/useQueries';
import type { NodeData } from '../backend';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, Maximize2, Plus, Trash2, Link as LinkIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface GraphNode {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  title: string;
  category: string;
  fixed: boolean;
}

interface GraphLink {
  source: string;
  target: string;
  isBidirectional: boolean;
  relationshipId: string;
}

export default function GraphEditorPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [links, setLinks] = useState<GraphLink[]>([]);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [showRelationshipDialog, setShowRelationshipDialog] = useState(false);
  const [relationshipSource, setRelationshipSource] = useState<string>('');
  const [relationshipTarget, setRelationshipTarget] = useState<string>('');
  const [relationshipProperties, setRelationshipProperties] = useState('');
  const [isBidirectional, setIsBidirectional] = useState(false);
  const animationRef = useRef<number | undefined>(undefined);

  const { data: graphNodes = [], isLoading: nodesLoading } = useGetGraphNodes();
  const { data: relationships = [], isLoading: relationshipsLoading } = useGetAllRelationships();
  const addRelationshipMutation = useAddRelationship();
  const deleteRelationshipMutation = useDeleteRelationship();

  // Initialize graph data from documents and relationships
  useEffect(() => {
    if (graphNodes.length === 0) {
      setNodes([]);
      setLinks([]);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const centerX = canvas.width / 2 || 400;
    const centerY = canvas.height / 2 || 300;
    const radius = Math.min(canvas.width || 800, canvas.height || 600) / 3;

    const newNodes: GraphNode[] = graphNodes.map((node, i) => {
      const angle = (i / graphNodes.length) * 2 * Math.PI;
      return {
        id: node.id,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
        vx: 0,
        vy: 0,
        title: node.title,
        category: node.category || 'Uncategorized',
        fixed: false,
      };
    });

    const newLinks: GraphLink[] = relationships.map((rel) => ({
      source: rel.source,
      target: rel.target,
      isBidirectional: rel.isBidirectional,
      relationshipId: rel.id,
    }));

    setNodes(newNodes);
    setLinks(newLinks);
  }, [graphNodes, relationships]);

  // Force simulation
  useEffect(() => {
    if (nodes.length === 0) return;

    const simulate = () => {
      setNodes((prevNodes) => {
        const newNodes = [...prevNodes];

        // Apply forces
        for (let i = 0; i < newNodes.length; i++) {
          if (newNodes[i].fixed) continue;

          // Repulsion between nodes
          for (let j = i + 1; j < newNodes.length; j++) {
            const dx = newNodes[j].x - newNodes[i].x;
            const dy = newNodes[j].y - newNodes[i].y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const force = 3000 / (dist * dist);

            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            if (!newNodes[i].fixed) {
              newNodes[i].vx -= fx;
              newNodes[i].vy -= fy;
            }
            if (!newNodes[j].fixed) {
              newNodes[j].vx += fx;
              newNodes[j].vy += fy;
            }
          }

          // Attraction along links
          links.forEach((link) => {
            const sourceIdx = newNodes.findIndex((n) => n.id === link.source);
            const targetIdx = newNodes.findIndex((n) => n.id === link.target);
            if (sourceIdx === -1 || targetIdx === -1) return;

            const dx = newNodes[targetIdx].x - newNodes[sourceIdx].x;
            const dy = newNodes[targetIdx].y - newNodes[sourceIdx].y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const force = (dist - 200) * 0.015;

            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            if (!newNodes[sourceIdx].fixed) {
              newNodes[sourceIdx].vx += fx;
              newNodes[sourceIdx].vy += fy;
            }
            if (!newNodes[targetIdx].fixed) {
              newNodes[targetIdx].vx -= fx;
              newNodes[targetIdx].vy -= fy;
            }
          });

          // Center gravity
          const canvas = canvasRef.current;
          if (canvas) {
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const dx = centerX - newNodes[i].x;
            const dy = centerY - newNodes[i].y;
            newNodes[i].vx += dx * 0.002;
            newNodes[i].vy += dy * 0.002;
          }
        }

        // Update positions
        for (let i = 0; i < newNodes.length; i++) {
          if (newNodes[i].fixed) continue;

          newNodes[i].vx *= 0.85; // Damping
          newNodes[i].vy *= 0.85;
          newNodes[i].x += newNodes[i].vx;
          newNodes[i].y += newNodes[i].vy;
        }

        return newNodes;
      });

      animationRef.current = requestAnimationFrame(simulate);
    };

    animationRef.current = requestAnimationFrame(simulate);

    return () => {
      if (animationRef.current !== undefined) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [nodes.length, links]);

  // Render canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(transform.x, transform.y);
      ctx.scale(transform.scale, transform.scale);

      // Draw links
      ctx.strokeStyle = 'oklch(0.556 0 0 / 0.4)';
      ctx.lineWidth = 2;
      links.forEach((link) => {
        const source = nodes.find((n) => n.id === link.source);
        const target = nodes.find((n) => n.id === link.target);
        if (!source || !target) return;

        ctx.beginPath();
        ctx.moveTo(source.x, source.y);
        ctx.lineTo(target.x, target.y);
        ctx.stroke();

        // Draw arrow for unidirectional relationships
        if (!link.isBidirectional) {
          const angle = Math.atan2(target.y - source.y, target.x - source.x);
          const arrowSize = 12;
          const arrowX = target.x - Math.cos(angle) * 30;
          const arrowY = target.y - Math.sin(angle) * 30;

          ctx.beginPath();
          ctx.moveTo(arrowX, arrowY);
          ctx.lineTo(
            arrowX - arrowSize * Math.cos(angle - Math.PI / 6),
            arrowY - arrowSize * Math.sin(angle - Math.PI / 6)
          );
          ctx.moveTo(arrowX, arrowY);
          ctx.lineTo(
            arrowX - arrowSize * Math.cos(angle + Math.PI / 6),
            arrowY - arrowSize * Math.sin(angle + Math.PI / 6)
          );
          ctx.stroke();
        }
      });

      // Draw nodes
      nodes.forEach((node) => {
        const isSelected = node.id === selectedNode;
        const isHovered = node.id === hoveredNode;
        const nodeRadius = isSelected ? 28 : isHovered ? 24 : 22;

        // Node color based on category
        const nodeColor = 'oklch(0.646 0.222 260)'; // Blue for all nodes

        // Node circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI);
        ctx.fillStyle = nodeColor;
        ctx.fill();

        if (isSelected) {
          ctx.strokeStyle = 'oklch(0.922 0 0)';
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (isHovered) {
          ctx.strokeStyle = 'oklch(0.708 0 0 / 0.5)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Node label
        ctx.fillStyle = 'oklch(0.985 0 0)';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const text = node.title.length > 15 ? node.title.substring(0, 15) + '...' : node.title;
        ctx.fillText(text, node.x, node.y + 40);

        // Category indicator
        if (node.category && node.category !== 'Uncategorized') {
          ctx.font = '10px sans-serif';
          ctx.fillStyle = 'oklch(0.708 0 0 / 0.7)';
          ctx.fillText(node.category, node.x, node.y + 55);
        }
      });

      ctx.restore();
    };

    const animate = () => {
      render();
      requestAnimationFrame(animate);
    };

    animate();
  }, [nodes, links, transform, selectedNode, hoveredNode]);

  // Handle canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resizeCanvas = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  // Mouse handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left - transform.x) / transform.scale;
    const y = (e.clientY - rect.top - transform.y) / transform.scale;

    // Check if clicking on a node
    const clickedNode = nodes.find((node) => {
      const dx = node.x - x;
      const dy = node.y - y;
      return Math.sqrt(dx * dx + dy * dy) < 22;
    });

    if (clickedNode) {
      setDraggedNode(clickedNode.id);
      setSelectedNode(clickedNode.id);
      setNodes((prev) => prev.map((n) => (n.id === clickedNode.id ? { ...n, fixed: true } : n)));
    } else {
      setIsDragging(true);
      setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
      setSelectedNode(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left - transform.x) / transform.scale;
    const y = (e.clientY - rect.top - transform.y) / transform.scale;

    if (draggedNode) {
      setNodes((prev) =>
        prev.map((n) => (n.id === draggedNode ? { ...n, x, y, vx: 0, vy: 0 } : n))
      );
    } else if (isDragging) {
      setTransform((prev) => ({
        ...prev,
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      }));
    } else {
      // Update hovered node
      const hoveredNode = nodes.find((node) => {
        const dx = node.x - x;
        const dy = node.y - y;
        return Math.sqrt(dx * dx + dy * dy) < 22;
      });
      setHoveredNode(hoveredNode?.id || null);
    }
  };

  const handleMouseUp = () => {
    if (draggedNode) {
      setNodes((prev) => prev.map((n) => (n.id === draggedNode ? { ...n, fixed: false } : n)));
      setDraggedNode(null);
    }
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setTransform((prev) => ({
      ...prev,
      scale: Math.max(0.1, Math.min(3, prev.scale * delta)),
    }));
  };

  const handleZoomIn = () => {
    setTransform((prev) => ({ ...prev, scale: Math.min(3, prev.scale * 1.2) }));
  };

  const handleZoomOut = () => {
    setTransform((prev) => ({ ...prev, scale: Math.max(0.1, prev.scale / 1.2) }));
  };

  const handleResetView = () => {
    setTransform({ x: 0, y: 0, scale: 1 });
  };

  const handleCreateRelationship = () => {
    if (!selectedNode) {
      toast.error('Please select a source node first');
      return;
    }
    setRelationshipSource(selectedNode);
    setRelationshipTarget('');
    setRelationshipProperties('');
    setIsBidirectional(false);
    setShowRelationshipDialog(true);
  };

  const handleSaveRelationship = async () => {
    if (!relationshipSource || !relationshipTarget) {
      toast.error('Please select both source and target nodes');
      return;
    }

    if (relationshipSource === relationshipTarget) {
      toast.error('Source and target must be different');
      return;
    }

    try {
      await addRelationshipMutation.mutateAsync({
        source: relationshipSource,
        target: relationshipTarget,
        properties: relationshipProperties,
        isBidirectional,
      });
      setShowRelationshipDialog(false);
    } catch (error) {
      console.error('Failed to create relationship:', error);
    }
  };

  const handleDeleteRelationship = async (relationshipId: string) => {
    if (confirm('Are you sure you want to delete this relationship?')) {
      await deleteRelationshipMutation.mutateAsync(relationshipId);
    }
  };

  const selectedNodeData = nodes.find((n) => n.id === selectedNode);
  const selectedNodeRelationships = links.filter(
    (l) => l.source === selectedNode || l.target === selectedNode
  );

  // Loading state
  if (nodesLoading || relationshipsLoading) {
    return (
      <div className="flex h-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading graph data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex flex-1 overflow-hidden">
        {/* Graph Canvas */}
        <div className="relative flex-1" ref={containerRef}>
          <canvas
            ref={canvasRef}
            className="h-full w-full cursor-move bg-background"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
          />

          {/* Controls */}
          <div className="absolute right-4 top-4 flex flex-col gap-2">
            <Button size="icon" variant="secondary" onClick={handleZoomIn}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="secondary" onClick={handleZoomOut}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="secondary" onClick={handleResetView}>
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Instructions */}
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Card className="max-w-md">
                <CardHeader>
                  <CardTitle>No Documents Available</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Create documents in the Graph Editor or upload documents in the Document Library to create nodes in the graph.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Side Panel */}
        <div className="w-80 border-l border-border bg-card">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-4">
              <div>
                <h2 className="text-lg font-semibold mb-2">Graph Editor</h2>
                <p className="text-sm text-muted-foreground">
                  Click nodes to select, drag to reposition, and create relationships between documents.
                </p>
              </div>

              {selectedNodeData ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Selected Node</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">ID</Label>
                      <p className="font-mono text-xs truncate">{selectedNodeData.id}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Title</Label>
                      <p className="font-medium">{selectedNodeData.title}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Category</Label>
                      <Badge variant="secondary">
                        {selectedNodeData.category || 'Uncategorized'}
                      </Badge>
                    </div>
                    <Button
                      onClick={handleCreateRelationship}
                      className="w-full gap-2"
                      size="sm"
                    >
                      <Plus className="h-4 w-4" />
                      Create Relationship
                    </Button>

                    {selectedNodeRelationships.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">
                          Relationships ({selectedNodeRelationships.length})
                        </Label>
                        <div className="space-y-2">
                          {selectedNodeRelationships.map((rel) => {
                            const otherNodeId = rel.source === selectedNode ? rel.target : rel.source;
                            const otherNode = nodes.find((n) => n.id === otherNodeId);
                            const direction = rel.source === selectedNode ? '→' : '←';
                            return (
                              <div
                                key={rel.relationshipId}
                                className="flex items-center justify-between gap-2 rounded-md border border-border p-2"
                              >
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <LinkIcon className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                  <span className="text-xs truncate">
                                    {direction} {otherNode?.title || 'Unknown'}
                                  </span>
                                  {rel.isBidirectional && (
                                    <Badge variant="outline" className="text-xs">↔</Badge>
                                  )}
                                </div>
                                <Button
                                  onClick={() => handleDeleteRelationship(rel.relationshipId)}
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-4 text-center text-sm text-muted-foreground">
                    Select a node to view details and create relationships
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Graph Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Nodes:</span>
                    <span className="font-medium">{nodes.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Relationships:</span>
                    <span className="font-medium">{links.length}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        </div>
      </div>

      {/* Relationship Dialog */}
      <Dialog open={showRelationshipDialog} onOpenChange={setShowRelationshipDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Relationship</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Source Node</Label>
              <Input
                value={nodes.find((n) => n.id === relationshipSource)?.title || ''}
                disabled
              />
            </div>
            <div className="space-y-2">
              <Label>Target Node</Label>
              <Select value={relationshipTarget} onValueChange={setRelationshipTarget}>
                <SelectTrigger>
                  <SelectValue placeholder="Select target node" />
                </SelectTrigger>
                <SelectContent>
                  {nodes
                    .filter((n) => n.id !== relationshipSource)
                    .map((node) => (
                      <SelectItem key={node.id} value={node.id}>
                        {node.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Properties (optional)</Label>
              <Input
                value={relationshipProperties}
                onChange={(e) => setRelationshipProperties(e.target.value)}
                placeholder="e.g., references, depends on"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="bidirectional"
                checked={isBidirectional}
                onCheckedChange={(checked) => setIsBidirectional(checked as boolean)}
              />
              <Label htmlFor="bidirectional" className="cursor-pointer">
                Bidirectional relationship
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRelationshipDialog(false)}
              disabled={addRelationshipMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveRelationship}
              disabled={addRelationshipMutation.isPending || !relationshipTarget}
            >
              {addRelationshipMutation.isPending ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                  Creating...
                </>
              ) : (
                'Create Relationship'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
