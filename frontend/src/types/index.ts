export enum UserRole {
  PATIENT = 'PATIENT',
  DOCTOR = 'DOCTOR',
  FINANCE = 'FINANCE'
}

export enum VisitStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Visit {
  id: string;
  patientId: string;
  doctorId: string;
  status: VisitStatus;
  scheduledAt: string;
  startedAt?: string;
  endedAt?: string;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  patient: {
    id: string;
    fullName: string;
    email: string;
  };
  doctor: {
    id: string;
    fullName: string;
    email: string;
  };
  treatments: Treatment[];
}

export interface Treatment {
  id: string;
  visitId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  createdAt: string;
  updatedAt: string;
}

export interface Doctor {
  id: string;
  fullName: string;
  email: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
}

export interface CreateVisitData {
  doctorId: string;
  scheduledAt: string;
}

export interface CreateTreatmentData {
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface UpdateTreatmentData {
  name?: string;
  quantity?: number;
  unitPrice?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface FinanceSearchParams {
  doctorName?: string;
  patientName?: string;
  visitId?: string;
  status?: VisitStatus;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface DashboardStats {
  todayRevenue: number;
  visitsByStatus: Record<VisitStatus, number>;
  topDoctorsByRevenue: Array<{
    doctorId: string;
    doctorName: string;
    totalRevenue: number;
  }>;
}

export interface ApiError {
  error: string;
  message: string;
  details?: Array<{
    field: string;
    code: string;
    message: string;
  }>;
}