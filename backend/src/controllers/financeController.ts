import { Request, Response, NextFunction } from 'express';
import { FinanceService } from '@/services/financeService';
import { FinanceQueryRequest } from '@/utils/validation';

const financeService = new FinanceService();

export class FinanceController {
  async searchVisits(req: Request, res: Response, next: NextFunction) {
    try {
      const query: FinanceQueryRequest = req.query as any;
      const result = await financeService.searchVisits(query);
      
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getDashboardStats(_req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await financeService.getDashboardStats();
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }
}