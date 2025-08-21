import { PrismaClient } from '@prisma/client';
import { FinanceQueryRequest } from '@/utils/validation';
import { VisitStatus, DashboardStats } from '@/types';

const prisma = new PrismaClient();

export class FinanceService {
  async searchVisits(query: FinanceQueryRequest) {
    const { 
      doctorName, 
      patientName, 
      visitId, 
      status, 
      from, 
      to, 
      page, 
      pageSize, 
      sort, 
      order 
    } = query;

    const skip = (page - 1) * pageSize;
    
    // Build where clause
    const where: any = {};

    if (visitId) {
      where.id = { contains: visitId, mode: 'insensitive' };
    }

    if (status) {
      where.status = status;
    }

    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = from;
      if (to) where.createdAt.lte = to;
    }

    if (doctorName) {
      where.doctor = {
        fullName: { contains: doctorName, mode: 'insensitive' }
      };
    }

    if (patientName) {
      where.patient = {
        fullName: { contains: patientName, mode: 'insensitive' }
      };
    }

    // Build order by
    let orderBy: any = {};
    switch (sort) {
      case 'scheduledAt':
        orderBy = { scheduledAt: order };
        break;
      case 'totalAmount':
        orderBy = { totalAmount: order };
        break;
      case 'status':
        orderBy = { status: order };
        break;
      case 'doctorName':
        orderBy = { doctor: { fullName: order } };
        break;
      case 'patientName':
        orderBy = { patient: { fullName: order } };
        break;
      default:
        orderBy = { createdAt: order };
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
          treatments: {
            select: {
              id: true,
              name: true,
              quantity: true,
              unitPrice: true,
              lineTotal: true
            }
          }
        },
        orderBy,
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

  async getDashboardStats(): Promise<DashboardStats> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    // Today's revenue from completed visits
    const todayRevenueResult = await prisma.visit.aggregate({
      where: {
        status: VisitStatus.COMPLETED,
        endedAt: {
          gte: startOfDay,
          lt: endOfDay
        }
      },
      _sum: { totalAmount: true }
    });

    const todayRevenue = Number(todayRevenueResult._sum.totalAmount || 0);

    // Visits by status
    const visitStatusCounts = await prisma.visit.groupBy({
      by: ['status'],
      _count: { status: true }
    });

    const visitsByStatus: Record<VisitStatus, number> = {
      [VisitStatus.SCHEDULED]: 0,
      [VisitStatus.IN_PROGRESS]: 0,
      [VisitStatus.COMPLETED]: 0,
      [VisitStatus.CANCELLED]: 0
    };

    visitStatusCounts.forEach((item: any) => {
      visitsByStatus[item.status as VisitStatus] = item._count.status;
    });

    // Top doctors by revenue (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    const topDoctorsData = await prisma.visit.groupBy({
      by: ['doctorId'],
      where: {
        status: VisitStatus.COMPLETED,
        endedAt: { gte: thirtyDaysAgo }
      },
      _sum: { totalAmount: true },
      orderBy: { _sum: { totalAmount: 'desc' } },
      take: 5
    });

    // Get doctor names
    const doctorIds = topDoctorsData.map((d: any) => d.doctorId);
    const doctors = await prisma.user.findMany({
      where: { id: { in: doctorIds } },
      select: { id: true, fullName: true }
    });

    const doctorMap = new Map(doctors.map((d: any) => [d.id, d.fullName]));

    const topDoctorsByRevenue = topDoctorsData.map((item: any) => ({
      doctorId: item.doctorId,
      doctorName: doctorMap.get(item.doctorId) || 'Unknown',
      totalRevenue: Number(item._sum.totalAmount || 0)
    }));

    return {
      todayRevenue,
      visitsByStatus,
      topDoctorsByRevenue
    };
  }
}