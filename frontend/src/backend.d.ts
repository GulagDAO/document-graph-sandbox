import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface NodeData {
    id: string;
    title: string;
    category: string;
}
export type DocumentData = {
    __kind__: "library";
    library: DocumentLibraryMetadata;
} | {
    __kind__: "document";
    document: Document;
};
export type Time = bigint;
export interface DocumentLibraryMetadata {
    id: string;
    title: string;
    tags: Array<string>;
    summary: string;
    blobId: ExternalBlob;
    uploadDate: Time;
}
export interface Document {
    id: DocumentId;
    categories: Array<CategoryId>;
    title: string;
    created: Time;
    modified: Time;
    content: string;
    tags: Array<TagId>;
    blobs: Array<ExternalBlob>;
    versions: Array<VersionId>;
}
export type TagId = bigint;
export type RelationshipTypeId = bigint;
export type DocumentId = string;
export type CategoryId = bigint;
export type VersionId = bigint;
export type RelationshipId = string;
export interface UserProfile {
    name: string;
}
export interface Relationship {
    id: RelationshipId;
    source: DocumentId;
    properties: string;
    isBidirectional: boolean;
    target: DocumentId;
    relationshipType: RelationshipTypeId;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addRelationship(source: DocumentId, target: DocumentId, requestedRelationshipType: RelationshipTypeId | null, properties: string, isBidirectional: boolean): Promise<RelationshipId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createDocument(title: string, content: string): Promise<DocumentId>;
    deleteDocument(id: DocumentId): Promise<void>;
    deleteDocumentById(id: string): Promise<void>;
    deleteRelationship(id: RelationshipId): Promise<void>;
    exportDocumentById(id: string): Promise<ExternalBlob | null>;
    getAllDocuments(): Promise<Array<Document>>;
    getAllRelationships(): Promise<Array<Relationship>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDocument(id: DocumentId): Promise<Document>;
    getDocumentMetadata(id: string): Promise<DocumentLibraryMetadata | null>;
    getDocumentRelationships(docId: DocumentId): Promise<Array<Relationship>>;
    getGraphNodes(): Promise<Array<NodeData>>;
    getLibraryGraphRelationshipData(): Promise<Array<{
        source: string;
        target: string;
    }>>;
    getRelatedDocuments(docId: DocumentId): Promise<Array<DocumentData>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listAllDocuments(): Promise<Array<DocumentLibraryMetadata>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateDocument(id: DocumentId, title: string, content: string, categories: Array<CategoryId>, tags: Array<TagId>): Promise<void>;
    updateDocumentLibraryMetadata(id: string, title: string, summary: string, tags: Array<string>): Promise<void>;
    uploadDocumentWithMetadata(title: string, summary: string, tags: Array<string>, blob: ExternalBlob): Promise<string>;
}
