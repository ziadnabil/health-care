import { Router } from 'express';
import { FinanceController } from '@/controllers/financeController';
import { authenticateToken, requireRoles } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { financeQuerySchema } from '@/utils/validation';
import { UserRole } from '@/types';

const router = Router();
const financeController = new FinanceController();

// Apply authentication to all routes
router.use(authenticateToken);
router.use(requireRoles(UserRole.FINANCE));

/**
 * @swagger
 * /api/finance/visits:
 *   get:
 *     summary: Search visits with filters (Finance only)
 *     tags: [Finance]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: doctorName
 *         schema:
 *           type: string
 *       - in: query
 *         name: patientName
 *         schema:
 *           type: string
 *       - in: query
 *         name: visitId
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED]
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [createdAt, scheduledAt, totalAmount, status, doctorName, patientName]
 *           default: createdAt
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *     responses:
 *       200:
 *         description: Visits retrieved successfully
 */
router.get('/visits', validateQuery(financeQuerySchema), financeController.searchVisits);

/**
 * @swagger
 * /api/dashboard/stats:
 *   get:
 *     summary: Get dashboard statistics (Finance only)
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics retrieved successfully
 */
router.get('/stats', financeController.getDashboardStats);

export default router;