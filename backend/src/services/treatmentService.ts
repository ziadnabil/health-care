import { PrismaClient } from '@prisma/client';
import { NotFoundError, ForbiddenError, UnprocessableError } from '@/utils/errors';
import { VisitStatus } from '@/types';
import { CreateTreatmentRequest, UpdateTreatmentRequest } from '@/utils/validation';

const prisma = new PrismaClient();

export class TreatmentService {
  async addTreatment(visitId: string, doctorId: string, data: CreateTreatmentRequest) {
    return await prisma.$transaction(async (tx: any) => {
      // Verify visit exists and is in progress
      const visit = await tx.visit.findUnique({
        where: { id: visitId }
      });

      if (!visit) {
        throw new NotFoundError('Visit not found');
      }

      if (visit.doctorId !== doctorId) {
        throw new ForbiddenError('You can only add treatments to your own visits');
      }

      if (visit.status !== VisitStatus.IN_PROGRESS) {
        throw new UnprocessableError('Treatments can only be added to visits in progress');
      }

      // Calculate line total
      const lineTotal = data.quantity * data.unitPrice;

      // Create treatment
      const treatment = await tx.treatment.create({
        data: {
          visitId,
          name: data.name,
          quantity: data.quantity,
          unitPrice: data.unitPrice,
          lineTotal
        }
      });

      // Recalculate visit total
      await this.recalculateVisitTotal(tx, visitId);

      return this.serializeTreatment(treatment);
    });
  }

  async updateTreatment(treatmentId: string, doctorId: string, data: UpdateTreatmentRequest) {
    return await prisma.$transaction(async (tx: any) => {
      // Get treatment with visit info
      const treatment = await tx.treatment.findUnique({
        where: { id: treatmentId },
        include: { visit: true }
      });

      if (!treatment) {
        throw new NotFoundError('Treatment not found');
      }

      if (treatment.visit.doctorId !== doctorId) {
        throw new ForbiddenError('You can only modify treatments in your own visits');
      }

      if (treatment.visit.status !== VisitStatus.IN_PROGRESS) {
        throw new UnprocessableError('Treatments can only be modified in visits that are in progress');
      }

      // Calculate new line total if price or quantity changed
      const updateData: any = { ...data };
      if (data.quantity !== undefined || data.unitPrice !== undefined) {
        const quantity = data.quantity ?? treatment.quantity;
        const unitPrice = data.unitPrice ?? treatment.unitPrice;
        updateData.lineTotal = quantity * unitPrice;
      }

      // Update treatment
      const updatedTreatment = await tx.treatment.update({
        where: { id: treatmentId },
        data: updateData
      });

      // Recalculate visit total
      await this.recalculateVisitTotal(tx, treatment.visitId);

      return this.serializeTreatment(updatedTreatment);
    });
  }

  async deleteTreatment(treatmentId: string, doctorId: string) {
    return await prisma.$transaction(async (tx: any) => {
      // Get treatment with visit info
      const treatment = await tx.treatment.findUnique({
        where: { id: treatmentId },
        include: { visit: true }
      });

      if (!treatment) {
        throw new NotFoundError('Treatment not found');
      }

      if (treatment.visit.doctorId !== doctorId) {
        throw new ForbiddenError('You can only delete treatments from your own visits');
      }

      if (treatment.visit.status !== VisitStatus.IN_PROGRESS) {
        throw new UnprocessableError('Treatments can only be deleted from visits that are in progress');
      }

      // Delete treatment
      await tx.treatment.delete({
        where: { id: treatmentId }
      });

      // Recalculate visit total
      await this.recalculateVisitTotal(tx, treatment.visitId);

      return { message: 'Treatment deleted successfully' };
    });
  }

  async getTreatmentsByVisit(visitId: string) {
    const treatments = await prisma.treatment.findMany({
      where: { visitId },
      orderBy: { createdAt: 'asc' }
    });
    
    return treatments.map(treatment => this.serializeTreatment(treatment));
  }

  private async recalculateVisitTotal(tx: any, visitId: string): Promise<void> {
    // Calculate total from all treatments
    const totalResult = await tx.treatment.aggregate({
      where: { visitId },
      _sum: { lineTotal: true }
    });

    const totalAmount = totalResult._sum.lineTotal || 0;

    // Update visit total
    await tx.visit.update({
      where: { id: visitId },
      data: { totalAmount }
    });
  }

  private serializeTreatment(treatment: any) {
    return {
      ...treatment,
      unitPrice: parseFloat(treatment.unitPrice.toString()),
      lineTotal: parseFloat(treatment.lineTotal.toString())
    };
  }
}