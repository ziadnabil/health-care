import { Request, Response, NextFunction } from 'express';
import { VisitService } from '@/services/visitService';
import { TreatmentService } from '@/services/treatmentService';
import { AuthenticatedRequest } from '@/middleware/auth';
import { CreateVisitRequest, VisitQueryRequest, CreateTreatmentRequest, UpdateTreatmentRequest } from '@/utils/validation';
import { z } from 'zod';

const visitService = new VisitService();
const treatmentService = new TreatmentService();

const visitIdSchema = z.object({
  id: z.string().cuid('Invalid visit ID')
});

const treatmentIdSchema = z.object({
  treatmentId: z.string().cuid('Invalid treatment ID')
});

export class VisitController {
  async createVisit(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data: CreateVisitRequest = req.body;
      const visit = await visitService.createVisit(req.user.userId, data);
      
      res.status(201).json({
        message: 'Visit scheduled successfully',
        visit
      });
    } catch (error) {
      next(error);
    }
  }

  async getVisits(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const query: VisitQueryRequest = req.query as any;
      const result = await visitService.getVisits(req.user.userId, req.user.role, query);
      
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getVisitById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = visitIdSchema.parse(req.params);
      const visit = await visitService.getVisitById(id, req.user.userId, req.user.role);
      
      res.json(visit);
    } catch (error) {
      next(error);
    }
  }

  async startVisit(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = visitIdSchema.parse(req.params);
      const visit = await visitService.startVisit(id, req.user.userId);
      
      res.json({
        message: 'Visit started successfully',
        visit
      });
    } catch (error) {
      next(error);
    }
  }

  async completeVisit(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = visitIdSchema.parse(req.params);
      const visit = await visitService.completeVisit(id, req.user.userId);
      
      res.json({
        message: 'Visit completed successfully',
        visit
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelVisit(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = visitIdSchema.parse(req.params);
      const visit = await visitService.cancelVisit(id, req.user.userId, req.user.role);
      
      res.json({
        message: 'Visit cancelled successfully',
        visit
      });
    } catch (error) {
      next(error);
    }
  }

  async getDoctors(_req: Request, res: Response, next: NextFunction) {
    try {
      const doctors = await visitService.getDoctors();
      res.json(doctors);
    } catch (error) {
      next(error);
    }
  }

  async addTreatment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = visitIdSchema.parse(req.params);
      const data: CreateTreatmentRequest = req.body;
      const treatment = await treatmentService.addTreatment(id, req.user.userId, data);
      
      res.status(201).json({
        message: 'Treatment added successfully',
        treatment
      });
    } catch (error) {
      next(error);
    }
  }

  async updateTreatment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { treatmentId } = treatmentIdSchema.parse(req.params);
      const data: UpdateTreatmentRequest = req.body;
      const treatment = await treatmentService.updateTreatment(treatmentId, req.user.userId, data);
      
      res.json({
        message: 'Treatment updated successfully',
        treatment
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteTreatment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { treatmentId } = treatmentIdSchema.parse(req.params);
      const result = await treatmentService.deleteTreatment(treatmentId, req.user.userId);
      
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTreatments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = visitIdSchema.parse(req.params);
      const treatments = await treatmentService.getTreatmentsByVisit(id);
      
      res.json(treatments);
    } catch (error) {
      next(error);
    }
  }
}