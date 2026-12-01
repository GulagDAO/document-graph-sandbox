import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type {
  Document,
  Relationship,
  UserProfile,
  DocumentId,
  CategoryId,
  TagId,
  RelationshipId,
  RelationshipTypeId,
  DocumentLibraryMetadata,
  DocumentData,
  NodeData,
} from '../backend';
import { ExternalBlob } from '../backend';
import { toast } from 'sonner';

// Local type definitions for missing backend types
export interface Category {
  id: CategoryId;
  name: string;
  description: string;
}

export interface Tag {
  id: TagId;
  name: string;
}

export interface RelationshipType {
  id: RelationshipTypeId;
  name: string;
  description: string;
}

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save profile: ${error.message}`);
    },
  });
}

// Document Queries
export function useGetAllDocuments() {
  const { actor, isFetching } = useActor();

  return useQuery<Document[]>({
    queryKey: ['documents'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllDocuments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetDocument(id: DocumentId | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Document | null>({
    queryKey: ['document', id],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getDocument(id);
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useCreateDocument() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, content }: { title: string; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createDocument(title, content);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['graphNodes'] });
      toast.success('Document created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create document: ${error.message}`);
    },
  });
}

export function useUpdateDocument() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      title,
      content,
      categories,
      tags,
    }: {
      id: DocumentId;
      title: string;
      content: string;
      categories: CategoryId[];
      tags: TagId[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateDocument(id, title, content, categories, tags);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['document', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['graphNodes'] });
      toast.success('Document updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update document: ${error.message}`);
    },
  });
}

export function useDeleteDocument() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: DocumentId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteDocument(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['relationships'] });
      queryClient.invalidateQueries({ queryKey: ['graphNodes'] });
      toast.success('Document deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete document: ${error.message}`);
    },
  });
}

// Placeholder hooks for categories - backend methods not yet implemented
export function useGetAllCategories() {
  return useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      return [] as Category[];
    },
    enabled: false,
  });
}

export function useCreateCategory() {
  return useMutation({
    mutationFn: async (_: { name: string; description: string }) => {
      throw new Error('Category management not yet implemented in backend');
    },
  });
}

export function useUpdateCategory() {
  return useMutation({
    mutationFn: async (_: { id: CategoryId; name: string; description: string }) => {
      throw new Error('Category management not yet implemented in backend');
    },
  });
}

export function useDeleteCategory() {
  return useMutation({
    mutationFn: async (_: CategoryId) => {
      throw new Error('Category management not yet implemented in backend');
    },
  });
}

// Placeholder hooks for tags - backend methods not yet implemented
export function useGetAllTags() {
  return useQuery<Tag[]>({
    queryKey: ['tags'],
    queryFn: async () => {
      return [] as Tag[];
    },
    enabled: false,
  });
}

export function useCreateTag() {
  return useMutation({
    mutationFn: async (_: string) => {
      throw new Error('Tag management not yet implemented in backend');
    },
  });
}

export function useDeleteTag() {
  return useMutation({
    mutationFn: async (_: TagId) => {
      throw new Error('Tag management not yet implemented in backend');
    },
  });
}

// Placeholder hooks for relationship types - backend methods not yet implemented
export function useGetAllRelationshipTypes() {
  return useQuery<RelationshipType[]>({
    queryKey: ['relationshipTypes'],
    queryFn: async () => {
      return [] as RelationshipType[];
    },
    enabled: false,
  });
}

export function useCreateRelationshipType() {
  return useMutation({
    mutationFn: async (_: { name: string; description: string }) => {
      throw new Error('Relationship type management not yet implemented in backend');
    },
  });
}

export function useDeleteRelationshipType() {
  return useMutation({
    mutationFn: async (_: RelationshipTypeId) => {
      throw new Error('Relationship type management not yet implemented in backend');
    },
  });
}

// Relationship Queries
export function useGetAllRelationships() {
  const { actor, isFetching } = useActor();

  return useQuery<Relationship[]>({
    queryKey: ['relationships'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRelationships();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetDocumentRelationships(docId: DocumentId | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Relationship[]>({
    queryKey: ['documentRelationships', docId],
    queryFn: async () => {
      if (!actor || !docId) return [];
      return actor.getDocumentRelationships(docId);
    },
    enabled: !!actor && !isFetching && !!docId,
  });
}

export function useGetRelatedDocuments(docId: DocumentId | null) {
  const { actor, isFetching } = useActor();

  return useQuery<DocumentData[]>({
    queryKey: ['relatedDocuments', docId],
    queryFn: async () => {
      if (!actor || !docId) return [];
      return actor.getRelatedDocuments(docId);
    },
    enabled: !!actor && !isFetching && !!docId,
  });
}

export function useAddRelationship() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      source,
      target,
      relationshipType,
      properties,
      isBidirectional,
    }: {
      source: DocumentId;
      target: DocumentId;
      relationshipType?: RelationshipTypeId | null;
      properties: string;
      isBidirectional: boolean;
    }) => {
      if (!actor) throw new Error('Actor not available');
      // Pass null to use the default relationship type
      return actor.addRelationship(source, target, relationshipType ?? null, properties, isBidirectional);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['relationships'] });
      queryClient.invalidateQueries({ queryKey: ['documentRelationships'] });
      queryClient.invalidateQueries({ queryKey: ['relatedDocuments'] });
      toast.success('Relationship created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create relationship: ${error.message}`);
    },
  });
}

export function useDeleteRelationship() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: RelationshipId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteRelationship(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['relationships'] });
      queryClient.invalidateQueries({ queryKey: ['documentRelationships'] });
      queryClient.invalidateQueries({ queryKey: ['relatedDocuments'] });
      toast.success('Relationship deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete relationship: ${error.message}`);
    },
  });
}

// Admin Query
export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// Document Library Queries
export function useListAllDocuments() {
  const { actor, isFetching } = useActor();

  return useQuery<DocumentLibraryMetadata[]>({
    queryKey: ['documentLibrary'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllDocuments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUploadDocumentWithMetadata() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      title,
      summary,
      tags,
      blob,
    }: {
      title: string;
      summary: string;
      tags: string[];
      blob: ExternalBlob;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.uploadDocumentWithMetadata(title, summary, tags, blob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentLibrary'] });
      queryClient.invalidateQueries({ queryKey: ['graphNodes'] });
      toast.success('Document uploaded successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to upload document: ${error.message}`);
    },
  });
}

export function useDeleteDocumentById() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteDocumentById(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentLibrary'] });
      queryClient.invalidateQueries({ queryKey: ['relationships'] });
      queryClient.invalidateQueries({ queryKey: ['graphNodes'] });
      toast.success('Document deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete document: ${error.message}`);
    },
  });
}

export function useExportDocumentById() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.exportDocumentById(id);
    },
    onError: (error: Error) => {
      toast.error(`Failed to export document: ${error.message}`);
    },
  });
}

export function useUpdateDocumentLibraryMetadata() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      title,
      summary,
      tags,
    }: {
      id: string;
      title: string;
      summary: string;
      tags: string[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateDocumentLibraryMetadata(id, title, summary, tags);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentLibrary'] });
      queryClient.invalidateQueries({ queryKey: ['graphNodes'] });
      toast.success('Document metadata updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update metadata: ${error.message}`);
    },
  });
}

// Graph Nodes Query - uses the backend's getGraphNodes method
export function useGetGraphNodes() {
  const { actor, isFetching } = useActor();

  return useQuery<NodeData[]>({
    queryKey: ['graphNodes'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getGraphNodes();
    },
    enabled: !!actor && !isFetching,
  });
}
