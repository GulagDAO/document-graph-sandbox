import Map "mo:core/Map";
import Principal "mo:core/Principal";
import ExternalBlob "blob-storage/Storage";

module {
  // Old types reflecting legacy system structure
  type OldDocument = {
    id : Text;
    title : Text;
    content : Text;
    created : Int;
    modified : Int;
    categories : [Nat];
    tags : [Nat];
    versions : [Nat];
    blobs : [ExternalBlob.ExternalBlob];
  };

  type OldRelationship = {
    id : Text;
    source : Text;
    target : Text;
    relationshipType : Nat;
    properties : Text;
    isBidirectional : Bool;
  };

  type OldCategory = {
    id : Nat;
    name : Text;
    description : Text;
  };

  type OldTag = {
    id : Nat;
    name : Text;
  };

  type OldRelationshipType = {
    id : Nat;
    name : Text;
    description : Text;
  };

  type OldDocumentLibraryMetadata = {
    id : Text;
    blobId : ExternalBlob.ExternalBlob;
    title : Text;
    summary : Text;
    tags : [Text];
    uploadDate : Int;
  };

  type OldUserProfile = {
    name : Text;
  };

  type OldActor = {
    documents : Map.Map<Text, OldDocument>;
    relationships : Map.Map<Text, OldRelationship>;
    categories : Map.Map<Nat, OldCategory>;
    tags : Map.Map<Nat, OldTag>;
    relationshipTypes : Map.Map<Nat, OldRelationshipType>;
    documentLibrary : Map.Map<Text, OldDocumentLibraryMetadata>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
    nextCategoryId : Nat;
    nextTagId : Nat;
    nextRelationshipTypeId : Nat;
  };

  // New types reflecting current system structure
  type NewDocument = {
    id : Text;
    title : Text;
    content : Text;
    created : Int;
    modified : Int;
    categories : [Nat];
    tags : [Nat];
    versions : [Nat];
    blobs : [ExternalBlob.ExternalBlob];
  };

  type NewRelationship = {
    id : Text;
    source : Text;
    target : Text;
    relationshipType : Nat;
    properties : Text;
    isBidirectional : Bool;
  };

  type NewCategory = {
    id : Nat;
    name : Text;
    description : Text;
  };

  type NewTag = {
    id : Nat;
    name : Text;
  };

  type NewRelationshipType = {
    id : Nat;
    name : Text;
    description : Text;
  };

  type NewDocumentLibraryMetadata = {
    id : Text;
    blobId : ExternalBlob.ExternalBlob;
    title : Text;
    summary : Text;
    tags : [Text];
    uploadDate : Int;
  };

  type NewUserProfile = {
    name : Text;
  };

  type NewActor = {
    documents : Map.Map<Text, NewDocument>;
    relationships : Map.Map<Text, NewRelationship>;
    categories : Map.Map<Nat, NewCategory>;
    tags : Map.Map<Nat, NewTag>;
    relationshipTypes : Map.Map<Nat, NewRelationshipType>;
    documentLibrary : Map.Map<Text, NewDocumentLibraryMetadata>;
    userProfiles : Map.Map<Principal, NewUserProfile>;
    nextCategoryId : Nat;
    nextTagId : Nat;
    nextRelationshipTypeId : Nat;
    defaultRelationshipTypeId : ?Nat;
  };

  public func run(old : OldActor) : NewActor {
    // Direct mapping for all unchanged types
    {
      old with
      documents = old.documents;
      relationships = old.relationships;
      categories = old.categories;
      tags = old.tags;
      relationshipTypes = old.relationshipTypes;
      documentLibrary = old.documentLibrary;
      userProfiles = old.userProfiles;
      defaultRelationshipTypeId = ?0;
    };
  };
};

