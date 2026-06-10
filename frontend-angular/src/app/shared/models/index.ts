export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  user?: AuthUser;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
  tables: Table[];
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
}

export interface Table {
  id: string;
  name: string;
  posX: number;
  posY: number;
  color: string;
  projectId: string;
  columns: Column[];
  relationsFrom: Relation[];
  relationsTo: Relation[];
}

export interface CreateTableRequest {
  name: string;
  posX?: number;
  posY?: number;
  color?: string;
}

export interface UpdateTableRequest {
  name?: string;
  posX?: number;
  posY?: number;
  color?: string;
}

export interface Column {
  id: string;
  name: string;
  dataType: string;
  nullable: boolean;
  isPrimaryKey: boolean;
  isUnique: boolean;
  defaultValue: string | null;
  length: number | null;
  isIndex: boolean;
  orderPosition: number;
  tableId: string;
}

export interface CreateColumnRequest {
  name: string;
  dataType: string;
  nullable?: boolean;
  isPrimaryKey?: boolean;
  isUnique?: boolean;
  defaultValue?: string;
  length?: number;
  isIndex?: boolean;
  orderPosition?: number;
}

export interface UpdateColumnRequest {
  name?: string;
  dataType?: string;
  nullable?: boolean;
  isPrimaryKey?: boolean;
  isUnique?: boolean;
  defaultValue?: string;
  length?: number;
  isIndex?: boolean;
  orderPosition?: number;
}

export enum RelationType {
  ONE_TO_ONE = 'ONE_TO_ONE',
  ONE_TO_MANY = 'ONE_TO_MANY',
  MANY_TO_MANY = 'MANY_TO_MANY',
}

export interface Relation {
  id: string;
  projectId: string;
  relationType: RelationType;
  sourceTableId: string;
  targetTableId: string;
  sourceFieldId: string | null;
  targetFieldId: string | null;
  label: string | null;
  sourceTable?: Table;
  targetTable?: Table;
}

export interface CreateRelationRequest {
  projectId: string;
  relationType: RelationType;
  sourceTableId: string;
  targetTableId: string;
  sourceFieldId?: string;
  targetFieldId?: string;
  label?: string;
}

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warning';
}

export interface Camera {
  x: number;
  y: number;
  zoom: number;
}

export interface DragState {
  type: 'canvas' | 'table';
  tableId?: string;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
}
