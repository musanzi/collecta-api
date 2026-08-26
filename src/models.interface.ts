export type CollectionStatus = 'draft' | 'active' | 'archived';

export type JsonValue = string | number | boolean | null | JsonValue[] | IJsonObject;

export interface IJsonObject {
  [key: string]: JsonValue;
}

export interface IBaseModel {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface IRole extends IBaseModel {
  name: string;
  users?: IUser[];
}

export interface IUser extends IBaseModel {
  email: string;
  name: string;
  avatar: string | null;
  roles?: string[];
}

export interface ICollection extends IBaseModel {
  name: string;
  slug: string;
  description: string | null;
  status: CollectionStatus;
  createdById: string;
  createdBy?: IUser;
}

export interface ICollectionVersion extends IBaseModel {
  collectionId: string;
  collection?: ICollection;
  version: number;
  schema: IJsonObject;
  publishedAt: string | null;
}

export interface ISubmission extends IBaseModel {
  collectionId: string;
  collection?: ICollection;
  collectionVersionId: string;
  collectionVersion?: ICollectionVersion;
  agentId: string;
  agent?: IUser;
  responses: IJsonObject;
  clientCreatedAt: string;
  receivedAt: string;
  deviceId: string;
}
