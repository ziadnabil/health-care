import { Router } from 'express';
import { VisitController } from '@/controllers/visitController';
import { authenticateToken, requireRoles } from '@/middleware/auth';
import { validateBody, validateQuery } from '@/middleware/validation';
import { 
  createVisitSchema, 
  visitQuerySchema,
  createTreatmentSchema,
  updateTreatmentSchema
} from '@/utils/validation';
import { UserRole } from '@/types';

const router = Router();
const visitController = new VisitController();

// Apply authentication to all routes
router.use(authenticateToken);

/**
 * @swagger
 * /api/doctors:
 *   get:
 *     summary: Get list of all doctors
 *     tags: [Doctors]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of doctors retrieved successfully
 */
router.get('/doctors', visitController.getDoctors);

/**
 * @swagger
 * /api/visits:
 *   post:
 *     summary: Create a new visit (Patient only)
 *     tags: [Visits]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - doctorId
 *               - scheduledAt
 *             properties:
 *               doctorId:
 *                 type: string
 *               scheduledAt:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Visit scheduled successfully
 */
router.post('/visits', 
  requireRoles(UserRole.PATIENT), 
  validateBody(createVisitSchema), 
  visitController.createVisit as any
);

/**
 * @swagger
 * /api/visits:
 *   get:
 *     summary: Get visits
 *     tags: [Visits]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: mine
 *         schema:
 *           type: string
 *       - in: query
 *         name: doctor
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED]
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
 *     responses:
 *       200:
 *         description: Visits retrieved successfully
 */
router.get('/visits', validateQuery(visitQuerySchema), visitController.getVisits as any);

/**
 * @swagger
 * /api/visits/{id}:
 *   get:
 *     summary: Get visit by ID
 *     tags: [Visits]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Visit retrieved successfully
 */
router.get('/visits/:id', visitController.getVisitById as any);

/**
 * @swagger
 * /api/visits/{id}/start:
 *   patch:
 *     summary: Start a visit (Doctor only)
 *     tags: [Visits]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Visit started successfully
 */
router.patch('/visits/:id/start', 
  requireRoles(UserRole.DOCTOR), 
  visitController.startVisit as any
);

/**
 * @swagger
 * /api/visits/{id}/complete:
 *   patch:
 *     summary: Complete a visit (Doctor only)
 *     tags: [Visits]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Visit completed successfully
 */
router.patch('/visits/:id/complete', 
  requireRoles(UserRole.DOCTOR), 
  visitController.completeVisit as any
);

/**
 * @swagger
 * /api/visits/{id}/cancel:
 *   patch:
 *     summary: Cancel a visit
 *     tags: [Visits]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Visit cancelled successfully
 */
router.patch('/visits/:id/cancel', 
  requireRoles(UserRole.PATIENT, UserRole.FINANCE), 
  visitController.cancelVisit as any
);

/**
 * @swagger
 * /api/visits/{id}/treatments:
 *   post:
 *     summary: Add treatment to visit (Doctor only)
 *     tags: [Treatments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - quantity
 *               - unitPrice
 *             properties:
 *               name:
 *                 type: string
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *               unitPrice:
 *                 type: number
 *                 minimum: 0
 *     responses:
 *       201:
 *         description: Treatment added successfully
 */
router.post('/visits/:id/treatments', 
  requireRoles(UserRole.DOCTOR), 
  validateBody(createTreatmentSchema), 
  visitController.addTreatment as any
);

/**
 * @swagger
 * /api/visits/{id}/treatments:
 *   get:
 *     summary: Get treatments for visit
 *     tags: [Treatments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Treatments retrieved successfully
 */
router.get('/visits/:id/treatments', visitController.getTreatments as any);

/**
 * @swagger
 * /api/treatments/{treatmentId}:
 *   patch:
 *     summary: Update treatment (Doctor only)
 *     tags: [Treatments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: treatmentId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *               unitPrice:
 *                 type: number
 *                 minimum: 0
 *     responses:
 *       200:
 *         description: Treatment updated successfully
 */
router.patch('/treatments/:treatmentId', 
  requireRoles(UserRole.DOCTOR), 
  validateBody(updateTreatmentSchema), 
  visitController.updateTreatment as any
);

/**
 * @swagger
 * /api/treatments/{treatmentId}:
 *   delete:
 *     summary: Delete treatment (Doctor only)
 *     tags: [Treatments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: treatmentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Treatment deleted successfully
 */
router.delete('/treatments/:treatmentId', 
  requireRoles(UserRole.DOCTOR), 
  visitController.deleteTreatment as any
);

export default router;