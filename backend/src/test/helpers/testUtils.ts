import { PrismaClient } from '@prisma/client';
import { UserRole } from '@/types';
import bcrypt from 'bcryptjs';
import { generateAccessToken } from '@/utils/jwt';
import { JwtPayload } from '@/types';

const prisma = new PrismaClient();

export const createTestUser = async (role: UserRole, email?: string) => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  const defaultEmail = `test-${role.toLowerCase()}-${timestamp}-${random}@test.com`;
  
  const hashedPassword = await bcrypt.hash('password123', 12);
  
  return await prisma.user.create({
    data: {
      email: email || defaultEmail,
      hashedPassword,
      fullName: `Test ${role} ${timestamp}`,
      role
    }
  });
};

export const createTestDoctor = (email?: string) => createTestUser(UserRole.DOCTOR, email);
export const createTestPatient = (email?: string) => createTestUser(UserRole.PATIENT, email);
export const createTestFinance = (email?: string) => createTestUser(UserRole.FINANCE, email);

export const generateTestToken = (user: any): string => {
  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };
  return generateAccessToken(payload);
};

export const createTestVisit = async (patientId: string, doctorId: string, status: any = 'SCHEDULED') => {
  return await prisma.visit.create({
    data: {
      patientId,
      doctorId,
      status,
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      ...(status === 'IN_PROGRESS' && { startedAt: new Date() })
    }
  });
};

export const createTestTreatment = async (visitId: string) => {
  return await prisma.treatment.create({
    data: {
      visitId,
      name: 'Test Treatment',
      quantity: 1,
      unitPrice: 100.00,
      lineTotal: 100.00
    }
  });
};

export const cleanTestData = async () => {
  await prisma.treatment.deleteMany();
  await prisma.visit.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
};