import { UserRole, VisitStatus } from '@prisma/client';

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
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

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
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

// Re-export Prisma generated enums for convenience
export { UserRole, VisitStatus };