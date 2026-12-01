import { useState, useRef } from 'react';
import { Upload, FileText, Download, Trash2, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  useListAllDocuments,
  useUploadDocumentWithMetadata,
  useDeleteDocumentById,
  useExportDocumentById,
  useUpdateDocumentLibraryMetadata,
} from '../hooks/useQueries';
import { ExternalBlob } from '../backend';
import { toast } from 'sonner';

export default function DocumentLibraryPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadSummary, setUploadSummary] = useState('');
  const [uploadTags, setUploadTags] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [editingDoc, setEditingDoc] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editTags, setEditTags] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: documents = [], isLoading } = useListAllDocuments();
  const uploadMutation = useUploadDocumentWithMetadata();
  const deleteMutation = useDeleteDocumentById();
  const exportMutation = useExportDocumentById();
  const updateMutation = useUpdateDocumentLibraryMetadata();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg', 'image/jpg'];
      if (!validTypes.includes(file.type)) {
        toast.error('Please select a PDF, DOCX, or image file');
        return;
      }
      setSelectedFile(file);
      if (!uploadTitle) {
        setUploadTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !uploadTitle.trim()) {
      toast.error('Please select a file and provide a title');
      return;
    }

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      const tags = uploadTags.split(',').map(t => t.trim()).filter(t => t.length > 0);

      await uploadMutation.mutateAsync({
        title: uploadTitle,
        summary: uploadSummary,
        tags,
        blob,
      });

      // Reset form
      setSelectedFile(null);
      setUploadTitle('');
      setUploadSummary('');
      setUploadTags('');
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Upload error:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this document?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const handleExport = async (id: string, title: string) => {
    try {
      const blob = await exportMutation.mutateAsync(id);
      if (blob) {
        const url = blob.getDirectURL();
        const a = document.createElement('a');
        a.href = url;
        a.download = title;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast.success('Document exported successfully');
      }
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  const startEdit = (doc: any) => {
    setEditingDoc(doc.id);
    setEditTitle(doc.title);
    setEditSummary(doc.summary || '');
    setEditTags((doc.tags || []).join(', '));
  };

  const cancelEdit = () => {
    setEditingDoc(null);
    setEditTitle('');
    setEditSummary('');
    setEditTags('');
  };

  const saveEdit = async () => {
    if (!editingDoc || !editTitle.trim()) {
      toast.error('Title is required');
      return;
    }

    const tags = editTags.split(',').map(t => t.trim()).filter(t => t.length > 0);

    await updateMutation.mutateAsync({
      id: editingDoc,
      title: editTitle,
      summary: editSummary,
      tags,
    });

    cancelEdit();
  };

  const formatDate = (timestamp: bigint) => {
    try {
      const date = new Date(Number(timestamp) / 1000000);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return 'Unknown date';
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex-1 overflow-auto">
        <div className="container mx-auto max-w-7xl p-6">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Document Library</h1>
            <p className="mt-2 text-muted-foreground">
              Upload, manage, and organize your document files
            </p>
          </div>

          {/* Upload Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Document
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="file-upload">Select File (PDF, DOCX, or Image)</Label>
                  <Input
                    id="file-upload"
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,image/png,image/jpeg,image/jpg"
                    onChange={handleFileSelect}
                    disabled={uploadMutation.isPending}
                  />
                  {selectedFile && (
                    <p className="text-sm text-muted-foreground">
                      Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="upload-title">Title *</Label>
                  <Input
                    id="upload-title"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="Document title"
                    disabled={uploadMutation.isPending}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="upload-summary">Summary</Label>
                <Textarea
                  id="upload-summary"
                  value={uploadSummary}
                  onChange={(e) => setUploadSummary(e.target.value)}
                  placeholder="Brief description of the document"
                  rows={3}
                  disabled={uploadMutation.isPending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="upload-tags">Tags (comma-separated)</Label>
                <Input
                  id="upload-tags"
                  value={uploadTags}
                  onChange={(e) => setUploadTags(e.target.value)}
                  placeholder="e.g., report, analysis, 2025"
                  disabled={uploadMutation.isPending}
                />
              </div>

              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <Button
                onClick={handleUpload}
                disabled={!selectedFile || !uploadTitle.trim() || uploadMutation.isPending}
                className="w-full gap-2"
              >
                {uploadMutation.isPending ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Upload Document
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Documents List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Uploaded Documents ({documents.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  <FileText className="mx-auto mb-4 h-12 w-12 opacity-50" />
                  <p>No documents uploaded yet</p>
                  <p className="text-sm">Upload your first document to get started</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <div className="space-y-4">
                    {documents.map((doc) => (
                      <Card key={doc.id} className="border-2">
                        <CardContent className="p-4">
                          {editingDoc === doc.id ? (
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <Label htmlFor={`edit-title-${doc.id}`}>Title</Label>
                                <Input
                                  id={`edit-title-${doc.id}`}
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  placeholder="Document title"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor={`edit-summary-${doc.id}`}>Summary</Label>
                                <Textarea
                                  id={`edit-summary-${doc.id}`}
                                  value={editSummary}
                                  onChange={(e) => setEditSummary(e.target.value)}
                                  placeholder="Brief description"
                                  rows={3}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor={`edit-tags-${doc.id}`}>Tags</Label>
                                <Input
                                  id={`edit-tags-${doc.id}`}
                                  value={editTags}
                                  onChange={(e) => setEditTags(e.target.value)}
                                  placeholder="comma-separated tags"
                                />
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  onClick={saveEdit}
                                  disabled={updateMutation.isPending}
                                  size="sm"
                                  className="gap-2"
                                >
                                  {updateMutation.isPending ? (
                                    <>
                                      <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                      Saving...
                                    </>
                                  ) : (
                                    'Save Changes'
                                  )}
                                </Button>
                                <Button
                                  onClick={cancelEdit}
                                  variant="outline"
                                  size="sm"
                                  disabled={updateMutation.isPending}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 space-y-2">
                                <div className="flex items-start gap-3">
                                  <FileText className="mt-1 h-5 w-5 text-primary" />
                                  <div className="flex-1">
                                    <h3 className="font-semibold text-foreground">{doc.title}</h3>
                                    {doc.summary && (
                                      <p className="mt-1 text-sm text-muted-foreground">{doc.summary}</p>
                                    )}
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                      {doc.tags && doc.tags.map((tag, idx) => (
                                        <Badge key={idx} variant="secondary">
                                          {tag}
                                        </Badge>
                                      ))}
                                      <span className="text-xs text-muted-foreground">
                                        Uploaded: {formatDate(doc.uploadDate)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => startEdit(doc)}
                                  variant="outline"
                                  size="sm"
                                  className="gap-2"
                                >
                                  <Edit2 className="h-4 w-4" />
                                  Edit
                                </Button>
                                <Button
                                  onClick={() => handleExport(doc.id, doc.title)}
                                  variant="outline"
                                  size="sm"
                                  disabled={exportMutation.isPending}
                                  className="gap-2"
                                >
                                  <Download className="h-4 w-4" />
                                  Export
                                </Button>
                                <Button
                                  onClick={() => handleDelete(doc.id)}
                                  variant="destructive"
                                  size="sm"
                                  disabled={deleteMutation.isPending}
                                  className="gap-2"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Delete
                                </Button>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
