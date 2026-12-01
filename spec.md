# Document Graph Sandbox

## Overview
A web application for creating, managing, and visualizing document graphs where users can build interconnected networks of documents with various relationship types and hierarchical structures. The application includes a Document Library portal for uploading and managing document files, and a Graph Editor for creating visual relationships between uploaded documents.

## Core Features

### Document Library Portal
- Upload documents (PDF, DOCX, image files) using blob storage
- List view of all uploaded documents with metadata display
- Metadata editor panel for viewing and editing document title, summary, and tags
- Export and delete controls for each document
- Clear upload, export, and delete buttons for user interaction

### Graph Editor
- Define uploaded blob documents from Document Library as nodes in the graph
- Create edge relationships between document nodes with custom types
- Visual graph rendering with interactive force layout
- Zoom, pan, and navigation controls for the graph
- Node positioning and edge connection management
- Save and update graph relationships tied to document IDs
- Real-time graph updates when relationships change
- Automatic relationship type creation with default "Linked" type when none exists

### Relationship Management
- Create relationships between documents with custom types
- Define relationship properties and metadata
- Support for bidirectional and unidirectional relationships
- Relationship categories: hierarchical, reference, dependency, semantic
- Visual indicators for different relationship types
- Edge connections between uploaded document nodes
- Default relationship type initialization to prevent creation errors

### Search and Discovery
- Full-text search across all documents
- Filter documents by type, category, or metadata
- Graph-based discovery of related documents
- Advanced search with boolean operators
- Search result highlighting and ranking

### Data Organization
- Document categories and tagging system
- Hierarchical folder structure
- Custom metadata fields for documents
- Bulk operations for document management
- Import/export capabilities for document sets

## Frontend Reliability Requirements
- Implement error boundaries to catch and handle React component errors gracefully
- Add loading states and placeholders for all data-dependent components
- Include null/undefined checks for all data dependencies (documents, nodes, edges)
- Ensure main layout always renders visible content or fallback messages
- Provide "Loading..." states during data fetching and initialization
- Display "No data yet" messages when collections are empty
- Implement proper React Router configuration with correct component imports
- Validate all page route components are properly exported and imported
- Ensure GraphEditorPage and DocumentLibraryPage components are correctly linked
- Prevent blank screen rendering by always showing fallback UI elements

## Backend Data Storage
- Document Library: store uploaded document metadata including id, blobId, title, summary, tags, and upload date
- Document blobs: store actual file content in blob storage canister
- Document metadata mapping: maintain persistent store keyed by document ID or blob hash
- Relationships: store connection data between documents including type, direction, and properties
- Graph positioning: store node positioning and edge connection data for uploaded documents
- Categories: store document classification and tagging information
- User preferences: store graph layout settings and view configurations
- Search indices: maintain searchable content for fast retrieval
- Default relationship types: initialize and maintain at least one default relationship type ("Linked") for graph operations

## Backend Operations
- CRUD operations for relationships with unified document validation across both in-memory documents map and documentLibrary map
- Document upload with blob storage using existing storage mechanisms
- Document metadata management and retrieval
- Document export and deletion operations
- Graph traversal and relationship queries that span both document storage maps
- Graph relationship data maintenance for uploaded documents from both storage locations
- Unified relationship validation that accepts document IDs from either documents map or documentLibrary map
- Cross-map relationship queries that return related documents from both storage locations
- Search indexing and full-text search
- Data validation and integrity checks
- Bulk import/export operations
- Graph analysis and metrics calculation
- Automatic relationship type creation with default fallback when none exists
- Node data export including ID, Title, and Category fields for frontend rendering
- Category data merging with fallback to empty string or "Uncategorized" when not defined

## User Interface Components
- Document Library page accessible from main navigation
- Graph Editor page accessible from main navigation
- Document upload interface with file selection
- Document list view with metadata display
- Metadata editor panel for document properties
- Export and delete controls for individual documents
- Interactive graph canvas with zoom and pan controls
- Node creation interface for defining document nodes
- Edge creation tools for linking document relationships
- Relationship creation and editing forms
- Search interface with advanced options
- Navigation sidebar with categories and recent items
- Error boundary components for graceful error handling
- Loading placeholders and fallback UI elements
- Proper routing configuration with validated component imports
- Graph node rendering with ID, Title, and Category data fields

## User Workflows
1. Navigate to Document Library portal
2. Upload PDF, DOCX, or image files with metadata
3. View and edit document metadata in the editor panel
4. Export or delete uploaded documents
5. Navigate to Graph Editor page
6. Define uploaded documents as nodes in the graph
7. Create edge relationships between document nodes with automatic relationship type creation
8. Interact with visual graph using force layout
9. Save and update graph relationships
10. Navigate graph to discover connected documents
11. Search for specific documents or content
12. Organize documents into categories and hierarchies
13. Export graph data or specific document sets
14. Import existing document collections

## Technical Requirements
- Real-time graph updates when documents or relationships change
- Blob storage integration for document file handling
- Force layout algorithms for optimal graph presentation
- Responsive design for various screen sizes
- Keyboard shortcuts for common operations
- Auto-save capabilities for graph changes
- Performance optimization for large graph datasets
- Consistent theme and layout system across all portals
- Robust error handling and recovery mechanisms
- Reliable component initialization and rendering
- Proper React Router setup with validated imports
- Unified document existence validation across both in-memory documents and documentLibrary storage maps
- Cross-map relationship queries that aggregate results from both document storage locations
- Automatic default relationship type initialization to prevent graph creation errors
- Enhanced node data structure with ID, Title, and Category fields for consistent frontend rendering
- No authentication or authorization requirements
- App content language: English
