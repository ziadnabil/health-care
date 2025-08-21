import { z } from 'zod';
import { UserRole, VisitStatus } from '@/types';

// Auth schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(1, 'Full name is required'),
  role: z.nativeEnum(UserRole, { errorMap: () => ({ message: 'Invalid role' }) })
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required')
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
});

// User schemas
export const updateProfileSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').optional(),
  email: z.string().email('Invalid email format').optional()
});

// Visit schemas
export const createVisitSchema = z.object({
  doctorId: z.string().cuid('Invalid doctor ID'),
  scheduledAt: z.string().datetime('Invalid date format').transform(date => new Date(date))
});

export const visitQuerySchema = z.object({
  mine: z.string().optional().transform(val => val === 'true'),
  doctor: z.string().optional().transform(val => val === 'true'),
  status: z.nativeEnum(VisitStatus).optional(),
  page: z.string().optional().transform(val => val ? Math.max(1, parseInt(val)) : 1),
  pageSize: z.string().optional().transform(val => val ? Math.min(100, Math.max(1, parseInt(val))) : 10)
});

// Treatment schemas
export const createTreatmentSchema = z.object({
  name: z.string().min(1, 'Treatment name is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  unitPrice: z.number().min(0, 'Unit price cannot be negative').multipleOf(0.01, 'Price must have at most 2 decimal places')
});

export const updateTreatmentSchema = createTreatmentSchema.partial();

// Finance schemas
export const financeQuerySchema = z.object({
  doctorName: z.string().optional(),
  patientName: z.string().optional(),
  visitId: z.string().optional(),
  status: z.nativeEnum(VisitStatus).optional(),
  from: z.string().datetime().optional().transform(date => date ? new Date(date) : undefined),
  to: z.string().datetime().optional().transform(date => date ? new Date(date) : undefined),
  page: z.string().optional().transform(val => val ? Math.max(1, parseInt(val)) : 1),
  pageSize: z.string().optional().transform(val => val ? Math.min(100, Math.max(1, parseInt(val))) : 10),
  sort: z.string().optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc')
});

// Type exports
export type RegisterRequest = z.infer<typeof registerSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;
export type RefreshTokenRequest = z.infer<typeof refreshTokenSchema>;
export type UpdateProfileRequest = z.infer<typeof updateProfileSchema>;
export type CreateVisitRequest = z.infer<typeof createVisitSchema>;
export type VisitQueryRequest = z.infer<typeof visitQuerySchema>;
export type CreateTreatmentRequest = z.infer<typeof createTreatmentSchema>;
export type UpdateTreatmentRequest = z.infer<typeof updateTreatmentSchema>;
export type FinanceQueryRequest = z.infer<typeof financeQuerySchema>;