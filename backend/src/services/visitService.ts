import { PrismaClient } from '@prisma/client';
import { NotFoundError, ForbiddenError, ConflictError, UnprocessableError } from '@/utils/errors';
import { UserRole, VisitStatus } from '@/types';
import { CreateVisitRequest, VisitQueryRequest } from '@/utils/validation';

const prisma = new PrismaClient();

export class VisitService {
  async createVisit(patientId: string, data: CreateVisitRequest) {
    // Verify doctor exists and is actually a doctor
    const doctor = await prisma.user.findFirst({
      where: { 
        id: data.doctorId, 
        role: UserRole.DOCTOR 
      }
    });

    if (!doctor) {
      throw new NotFoundError('Doctor not found');
    }

    // Check if scheduled time is in the future
    if (data.scheduledAt <= new Date()) {
      throw new UnprocessableError('Visit must be scheduled for a future time');
    }

    const visit = await prisma.visit.create({
      data: {
        patientId,
        doctorId: data.doctorId,
        scheduledAt: data.scheduledAt,
        status: VisitStatus.SCHEDULED
      },
      include: {
        patient: {
          select: { id: true, fullName: true, email: true }
        },
        doctor: {
          select: { id: true, fullName: true, email: true }
        },
        treatments: true
      }
    });

    return visit;
  }

  async getVisits(userId: string, userRole: UserRole, query: VisitQueryRequest) {
    const { mine, doctor: isDoctorView, status, page, pageSize } = query;
    const skip = (page - 1) * pageSize;

    let where: any = {};

    // Apply role-based filters
    if (userRole === UserRole.PATIENT || mine) {
      where.patientId = userId;
    } else if (userRole === UserRole.DOCTOR || isDoctorView) {
      where.doctorId = userId;
      // For doctors, only show scheduled and in-progress visits
      if (!status) {
        where.status = { in: [VisitStatus.SCHEDULED, VisitStatus.IN_PROGRESS] };
      }
    } else if (userRole === UserRole.FINANCE) {
      // Finance can see all visits
    }

    // Apply status filter
    if (status) {
      where.status = status;
    }

    const [visits, total] = await Promise.all([
      prisma.visit.findMany({
        where,
        include: {
          patient: {
            select: { id: true, fullName: true, email: true }
          },
          doctor: {
            select: { id: true, fullName: true, email: true }
          },
          treatments: true
        },
        orderBy: { scheduledAt: 'desc' },
        skip,
        take: pageSize
      }),
      prisma.visit.count({ where })
    ]);

    return {
      data: visits,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  }

  async getVisitById(visitId: string, userId?: string, userRole?: UserRole) {
    const visit = await prisma.visit.findUnique({
      where: { id: visitId },
      include: {
        patient: {
          select: { id: true, fullName: true, email: true }
        },
        doctor: {
          select: { id: true, fullName: true, email: true }
        },
        treatments: true
      }
    });

    if (!visit) {
      throw new NotFoundError('Visit not found');
    }

    // Check permissions if user context is provided
    if (userId && userRole) {
      const canAccess = this.canUserAccessVisit(visit, userId, userRole);
      if (!canAccess) {
        throw new ForbiddenError('Access denied to this visit');
      }
    }

    return visit;
  }

  async startVisit(visitId: string, doctorId: string) {
    return await prisma.$transaction(async (tx: any) => {
      // Lock and get the visit
      const visit = await tx.visit.findUnique({
        where: { id: visitId },
        include: { doctor: true }
      });

      if (!visit) {
        throw new NotFoundError('Visit not found');
      }

      if (visit.doctorId !== doctorId) {
        throw new ForbiddenError('You can only start your own visits');
      }

      if (visit.status !== VisitStatus.SCHEDULED) {
        throw new UnprocessableError('Only scheduled visits can be started');
      }

      // Check if doctor has another active visit
      const activeVisit = await tx.visit.findFirst({
        where: {
          doctorId,
          status: VisitStatus.IN_PROGRESS
        }
      });

      if (activeVisit) {
        throw new ConflictError('Doctor already has an active visit');
      }

      // Start the visit
      const updatedVisit = await tx.visit.update({
        where: { id: visitId },
        data: {
          status: VisitStatus.IN_PROGRESS,
          startedAt: new Date()
        },
        include: {
          patient: {
            select: { id: true, fullName: true, email: true }
          },
          doctor: {
            select: { id: true, fullName: true, email: true }
          },
          treatments: true
        }
      });

      return updatedVisit;
    });
  }

  async completeVisit(visitId: string, doctorId: string) {
    return await prisma.$transaction(async (tx: any) => {
      const visit = await tx.visit.findUnique({
        where: { id: visitId },
        include: { treatments: true }
      });

      if (!visit) {
        throw new NotFoundError('Visit not found');
      }

      if (visit.doctorId !== doctorId) {
        throw new ForbiddenError('You can only complete your own visits');
      }

      if (visit.status !== VisitStatus.IN_PROGRESS) {
        throw new UnprocessableError('Only in-progress visits can be completed');
      }

      if (visit.treatments.length === 0) {
        throw new UnprocessableError('Visit must have at least one treatment to be completed');
      }

      const updatedVisit = await tx.visit.update({
        where: { id: visitId },
        data: {
          status: VisitStatus.COMPLETED,
          endedAt: new Date()
        },
        include: {
          patient: {
            select: { id: true, fullName: true, email: true }
          },
          doctor: {
            select: { id: true, fullName: true, email: true }
          },
          treatments: true
        }
      });

      return updatedVisit;
    });
  }

  async cancelVisit(visitId: string, userId: string, userRole: UserRole) {
    const visit = await prisma.visit.findUnique({
      where: { id: visitId }
    });

    if (!visit) {
      throw new NotFoundError('Visit not found');
    }

    // Check permissions
    if (userRole === UserRole.PATIENT && visit.patientId !== userId) {
      throw new ForbiddenError('You can only cancel your own visits');
    }

    if (userRole === UserRole.PATIENT && visit.status === VisitStatus.IN_PROGRESS) {
      throw new ForbiddenError('Cannot cancel a visit that is already in progress');
    }

    if (visit.status === VisitStatus.COMPLETED) {
      throw new UnprocessableError('Cannot cancel a completed visit');
    }

    if (visit.status === VisitStatus.CANCELLED) {
      throw new UnprocessableError('Visit is already cancelled');
    }

    const updatedVisit = await prisma.visit.update({
      where: { id: visitId },
      data: { status: VisitStatus.CANCELLED },
      include: {
        patient: {
          select: { id: true, fullName: true, email: true }
        },
        doctor: {
          select: { id: true, fullName: true, email: true }
        },
        treatments: true
      }
    });

    return updatedVisit;
  }

  async getDoctors() {
    return await prisma.user.findMany({
      where: { role: UserRole.DOCTOR },
      select: {
        id: true,
        fullName: true,
        email: true
      },
      orderBy: { fullName: 'asc' }
    });
  }

  private canUserAccessVisit(visit: any, userId: string, userRole: UserRole): boolean {
    switch (userRole) {
      case UserRole.PATIENT:
        return visit.patientId === userId;
      case UserRole.DOCTOR:
        return visit.doctorId === userId;
      case UserRole.FINANCE:
        return true;
      default:
        return false;
    }
  }
}