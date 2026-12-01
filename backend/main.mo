import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinStorage "blob-storage/Mixin";
import ExternalBlob "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Migration "migration";

(with migration = Migration.run)
actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Types for documents, relationships, and metadata
  type DocumentId = Text;
  type RelationshipId = Text;
  type CategoryId = Nat;
  type TagId = Nat;
  type VersionId = Nat;
  type RelationshipTypeId = Nat;

  type Document = {
    id : DocumentId;
    title : Text;
    content : Text;
    created : Time.Time;
    modified : Time.Time;
    categories : [CategoryId];
    tags : [TagId];
    versions : [VersionId];
    blobs : [ExternalBlob.ExternalBlob];
  };

  type Relationship = {
    id : RelationshipId;
    source : DocumentId;
    target : DocumentId;
    relationshipType : RelationshipTypeId;
    properties : Text;
    isBidirectional : Bool;
  };

  type Category = {
    id : CategoryId;
    name : Text;
    description : Text;
  };

  type Tag = {
    id : TagId;
    name : Text;
  };

  type RelationshipType = {
    id : RelationshipTypeId;
    name : Text;
    description : Text;
  };

  // Document Library Types
  type DocumentLibraryMetadata = {
    id : Text;
    blobId : ExternalBlob.ExternalBlob;
    title : Text;
    summary : Text;
    tags : [Text];
    uploadDate : Time.Time;
  };

  // Enum type for Document or Library Document
  public type DocumentData = {
    #document : Document;
    #library : DocumentLibraryMetadata;
  };

  // Extended DocumentData for graph nodes (with category support)
  type NodeData = {
    id : Text;
    title : Text;
    category : Text;
  };

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  // Comparison function for Document
  module Document {
    public func compare(doc1 : Document, doc2 : Document) : Order.Order {
      Text.compare(doc1.id, doc2.id);
    };
  };

  // Comparison function for Relationship
  module Relationship {
    public func compare(rel1 : Relationship, rel2 : Relationship) : Order.Order {
      Text.compare(rel1.id, rel2.id);
    };
  };

  // Storage of documents, relationships, categories, tags, and options
  let documents = Map.empty<DocumentId, Document>();
  let relationships = Map.empty<RelationshipId, Relationship>();
  let categories = Map.empty<CategoryId, Category>();
  let tags = Map.empty<TagId, Tag>();
  let relationshipTypes = Map.empty<RelationshipTypeId, RelationshipType>();
  let documentLibrary = Map.empty<Text, DocumentLibraryMetadata>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Counters for IDs
  var nextCategoryId : Nat = 0;
  var nextTagId : Nat = 0;
  var nextRelationshipTypeId : Nat = 0;
  var defaultRelationshipTypeId : ?RelationshipTypeId = ?0;

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Document Management (Requires user role)
  public shared ({ caller }) func createDocument(title : Text, content : Text) : async DocumentId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create documents");
    };
    let id = title # Time.now().toText();
    let newDoc : Document = {
      id;
      title;
      content;
      created = Time.now();
      modified = Time.now();
      categories = [];
      tags = [];
      versions = [];
      blobs = [];
    };
    documents.add(id, newDoc);
    id;
  };

  public shared ({ caller }) func updateDocument(id : DocumentId, title : Text, content : Text, categories : [CategoryId], tags : [TagId]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update documents");
    };
    switch (documents.get(id)) {
      case (null) { Runtime.trap("Document not found") };
      case (?doc) {
        let updatedDoc : Document = {
          id = doc.id;
          title;
          content;
          created = doc.created;
          modified = Time.now();
          categories;
          tags;
          versions = doc.versions;
          blobs = doc.blobs;
        };
        documents.add(id, updatedDoc);
      };
    };
  };

  public shared ({ caller }) func deleteDocument(id : DocumentId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete documents");
    };
    switch (documents.get(id)) {
      case (null) { Runtime.trap("Document not found") };
      case (?_) {
        documents.remove(id);

        // Also delete related relationships
        for (rel in relationships.entries()) {
          if (rel.1.source == id or rel.1.target == id) {
            relationships.remove(rel.0);
          };
        };
      };
    };
  };

  public query ({ caller }) func getDocument(id : DocumentId) : async Document {
    // Read access open to all users including guests
    switch (documents.get(id)) {
      case (null) { Runtime.trap("Document not found") };
      case (?doc) { doc };
    };
  };

  public query ({ caller }) func getAllDocuments() : async [Document] {
    // Read access open to all users including guests
    documents.values().toArray().sort();
  };

  // Relationship Management (No authorization required per specification)
  public shared ({ caller }) func addRelationship(source : DocumentId, target : DocumentId, requestedRelationshipType : ?RelationshipTypeId, properties : Text, isBidirectional : Bool) : async RelationshipId {
    // Determine relationship type
    let relationshipTypeId = switch (requestedRelationshipType) {
      case (?id) {
        // Verify that the requested relationship type exists
        switch (relationshipTypes.get(id)) {
          case (null) {
            Runtime.trap("Relationship type does not exist and cannot use default.");
          };
          case (?_) { id };
        };
      };
      case (null) {
        switch (defaultRelationshipTypeId) {
          case (?defaultId) { defaultId };
          case (null) { Runtime.trap("No default relationship type set"); };
        };
      };
    };

    // Check if either dictionary contains the document IDs, treat documentLibrary as valid document node lookup
    let sourceExists = documents.containsKey(source) or documentLibrary.containsKey(source);
    if (not sourceExists) {
      Runtime.trap("Source document not found");
    };

    let targetExists = documents.containsKey(target) or documentLibrary.containsKey(target);
    if (not targetExists) {
      Runtime.trap("Target document not found");
    };

    let relId = source # target # Time.now().toText();
    let newRelationship : Relationship = {
      id = relId;
      source;
      target;
      relationshipType = relationshipTypeId;
      properties;
      isBidirectional;
    };

    relationships.add(relId, newRelationship);
    relId;
  };

  public shared ({ caller }) func deleteRelationship(id : RelationshipId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete relationships");
    };
    switch (relationships.get(id)) {
      case (null) { Runtime.trap("Relationship not found") };
      case (?_) {
        relationships.remove(id);
      };
    };
  };

  public query ({ caller }) func getDocumentRelationships(docId : DocumentId) : async [Relationship] {
    // Read access open to all users including guests
    relationships.values().toArray().filter(
      func(rel) {
        rel.source == docId or rel.target == docId;
      }
    );
  };

  public query ({ caller }) func getAllRelationships() : async [Relationship] {
    // Read access open to all users including guests
    relationships.values().toArray().sort();
  };

  // Document Library Management (No authorization required per specification)
  public shared ({ caller }) func uploadDocumentWithMetadata(title : Text, summary : Text, tags : [Text], blob : ExternalBlob.ExternalBlob) : async Text {
    // No authorization check - open to all users including guests
    let id = title # Time.now().toText();
    let metadata : DocumentLibraryMetadata = {
      id;
      blobId = blob;
      title;
      summary;
      tags;
      uploadDate = Time.now();
    };
    documentLibrary.add(id, metadata);
    id;
  };

  public query ({ caller }) func listAllDocuments() : async [DocumentLibraryMetadata] {
    // No authorization check - open to all users including guests
    documentLibrary.values().toArray();
  };

  public query ({ caller }) func getDocumentMetadata(id : Text) : async ?DocumentLibraryMetadata {
    // No authorization check - open to all users including guests
    documentLibrary.get(id);
  };

  public query ({ caller }) func exportDocumentById(id : Text) : async ?ExternalBlob.ExternalBlob {
    // No authorization check - open to all users including guests
    switch (documentLibrary.get(id)) {
      case (null) { null };
      case (?metadata) { ?metadata.blobId };
    };
  };

  public shared ({ caller }) func deleteDocumentById(id : Text) : async () {
    // No authorization check - open to all users including guests
    documentLibrary.remove(id);
  };

  public shared ({ caller }) func updateDocumentLibraryMetadata(id : Text, title : Text, summary : Text, tags : [Text]) : async () {
    // No authorization check - open to all users including guests
    switch (documentLibrary.get(id)) {
      case (null) { Runtime.trap("Document not found") };
      case (?metadata) {
        let updatedMetadata : DocumentLibraryMetadata = {
          id = metadata.id;
          blobId = metadata.blobId;
          title;
          summary;
          tags;
          uploadDate = metadata.uploadDate;
        };
        documentLibrary.add(id, updatedMetadata);
      };
    };
  };

  public query ({ caller }) func getLibraryGraphRelationshipData() : async [({ source : Text; target : Text })] {
    // No authorization check - open to all users including guests
    let connections : List.List<{ source : Text; target : Text }> = List.empty();

    for (metadata in documentLibrary.values()) {
      if (metadata.title.contains(#text "Report")) {
        connections.add({
          source = metadata.id;
          target = metadata.id;
        });
      };
    };

    connections.values().toArray();
  };

  // Utility functions for graph export (No authorization required)
  public query ({ caller }) func getGraphNodes() : async [NodeData] {
    // Read access open to all users including guests
    let documentNodes = documents.values().toArray().map(
      func(doc) {
        {
          id = doc.id;
          title = doc.title;
          category = "Uncategorized";
        };
      }
    );

    let libraryNodes = documentLibrary.values().toArray().map(
      func(lib) {
        {
          id = lib.id;
          title = lib.title;
          category = "Uncategorized";
        };
      }
    );

    documentNodes.concat(libraryNodes);
  };

  // Utility function to get related documents and library metadata
  public query ({ caller }) func getRelatedDocuments(docId : DocumentId) : async [DocumentData] {
    // Read access open to all users including guests
    let relatedDocs = List.empty<DocumentData>();

    for (rel in relationships.values()) {
      if (rel.source == docId or rel.target == docId) {
        let otherId = if (rel.source == docId) { rel.target } else { rel.source };

        switch (documents.get(otherId)) {
          case (?doc) {
            relatedDocs.add(#document(doc));
          };
          case (null) {
            switch (documentLibrary.get(otherId)) {
              case (?metadata) {
                relatedDocs.add(#library(metadata));
              };
              case (null) {};
            };
          };
        };
      };
    };

    relatedDocs.values().toArray();
  };
};

