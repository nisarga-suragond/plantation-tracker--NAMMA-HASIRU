export type PlantStatus = 'alive' | 'dead' | 'needs-care';

export interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  createdAt: string;
  village?: string;
}

export interface Plant {
  id: string;
  userId: string;
  species: string;
  imageUrl: string;
  location: Location;
  status: PlantStatus;
  createdAt: string;
  updatedAt: string;
  lastMonitoringDate: string;
}

export interface Activity {
  id: string;
  plantId: string;
  userId: string;
  type: 'planting' | 'monitoring' | 'status-update';
  status: string;
  imageUrl?: string;
  timestamp: string;
  notes?: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}
