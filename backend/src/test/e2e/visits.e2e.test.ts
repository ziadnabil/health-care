import request from 'supertest';
import express from 'express';
import cors from 'cors';
import visitRoutes from '@/routes/visitRoutes';
import authRoutes from '@/routes/authRoutes';
import { errorHandler } from '@/middleware/errorHandler';
import { cleanTestData, createTestDoctor, createTestPatient, generateTestToken } from '../helpers/testUtils';
import { UserRole } from '@/types';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api', visitRoutes);
app.use('/api', authRoutes);
app.use(errorHandler);

describe('Visits E2E', () => {
  let doctor: any;
  let patient: any;
  let doctorToken: string;
  let patientToken: string;

  beforeEach(async () => {
    await cleanTestData();
    doctor = await createTestDoctor();
    patient = await createTestPatient();
    doctorToken = generateTestToken(doctor);
    patientToken = generateTestToken(patient);
  });

  describe('GET /api/doctors', () => {
    it('should return list of doctors', async () => {
      const response = await request(app)
        .get('/api/doctors')
        .set('Authorization', `Bearer ${patientToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toMatchObject({
        id: doctor.id,
        fullName: doctor.fullName,
        email: doctor.email
      });
    });
  });

  describe('POST /api/visits', () => {
    it('should create a visit as patient', async () => {
      const visitData = {
        doctorId: doctor.id,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };

      const response = await request(app)
        .post('/api/visits')
        .set('Authorization', `Bearer ${patientToken}`)
        .send(visitData)
        .expect(201);

      expect(response.body.message).toBe('Visit scheduled successfully');
      expect(response.body.visit).toMatchObject({
        patientId: patient.id,
        doctorId: doctor.id,
        status: 'SCHEDULED'
      });
    });

    it('should return 403 when doctor tries to create visit', async () => {
      const visitData = {
        doctorId: doctor.id,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };

      const response = await request(app)
        .post('/api/visits')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(visitData)
        .expect(403);

      expect(response.body.error).toBe('forbidden');
    });

    it('should return 404 for non-existent doctor', async () => {
      const visitData = {
        doctorId: 'clo9k6x7x0000d7l8gzj3k1f6', // Valid CUID format but non-existent
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };

      const response = await request(app)
        .post('/api/visits')
        .set('Authorization', `Bearer ${patientToken}`)
        .send(visitData)
        .expect(404);

      expect(response.body.error).toBe('not_found');
    });
  });

  describe('Visit State Transitions', () => {
    let visitId: string;

    beforeEach(async () => {
      // Create a visit first
      const visitData = {
        doctorId: doctor.id,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };

      const response = await request(app)
        .post('/api/visits')
        .set('Authorization', `Bearer ${patientToken}`)
        .send(visitData);

      visitId = response.body.visit.id;
    });

    it('should start visit as doctor', async () => {
      const response = await request(app)
        .patch(`/api/visits/${visitId}/start`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .expect(200);

      expect(response.body.visit.status).toBe('IN_PROGRESS');
      expect(response.body.visit.startedAt).toBeDefined();
    });

    it('should complete visit with treatments', async () => {
      // Start visit first
      await request(app)
        .patch(`/api/visits/${visitId}/start`)
        .set('Authorization', `Bearer ${doctorToken}`);

      // Add treatment
      await request(app)
        .post(`/api/visits/${visitId}/treatments`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({
          name: 'Test Treatment',
          quantity: 1,
          unitPrice: 100.00
        });

      // Complete visit
      const response = await request(app)
        .patch(`/api/visits/${visitId}/complete`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .expect(200);

      expect(response.body.visit.status).toBe('COMPLETED');
      expect(response.body.visit.endedAt).toBeDefined();
    });

    it('should return 422 when completing visit without treatments', async () => {
      // Start visit first
      await request(app)
        .patch(`/api/visits/${visitId}/start`)
        .set('Authorization', `Bearer ${doctorToken}`);

      // Try to complete without treatments
      const response = await request(app)
        .patch(`/api/visits/${visitId}/complete`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .expect(422);

      expect(response.body.error).toBe('unprocessable');
    });

    it('should prevent doctor from having multiple active visits', async () => {
      // Start first visit
      await request(app)
        .patch(`/api/visits/${visitId}/start`)
        .set('Authorization', `Bearer ${doctorToken}`);

      // Create second visit
      const visitData = {
        doctorId: doctor.id,
        scheduledAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
      };

      const secondVisit = await request(app)
        .post('/api/visits')
        .set('Authorization', `Bearer ${patientToken}`)
        .send(visitData);

      // Try to start second visit
      const response = await request(app)
        .patch(`/api/visits/${secondVisit.body.visit.id}/start`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .expect(409);

      expect(response.body.error).toBe('conflict');
    });
  });

  describe('Treatment Management', () => {
    let visitId: string;

    beforeEach(async () => {
      // Create and start a visit
      const visitData = {
        doctorId: doctor.id,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };

      const visitResponse = await request(app)
        .post('/api/visits')
        .set('Authorization', `Bearer ${patientToken}`)
        .send(visitData);

      visitId = visitResponse.body.visit.id;

      await request(app)
        .patch(`/api/visits/${visitId}/start`)
        .set('Authorization', `Bearer ${doctorToken}`);
    });

    it('should add treatment to visit', async () => {
      const treatmentData = {
        name: 'Blood Test',
        quantity: 2,
        unitPrice: 50.00
      };

      const response = await request(app)
        .post(`/api/visits/${visitId}/treatments`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(treatmentData)
        .expect(201);

      expect(response.body.treatment).toMatchObject({
        name: 'Blood Test',
        quantity: 2,
        unitPrice: 50.00,
        lineTotal: 100.00
      });
    });

    it('should update treatment', async () => {
      // Add treatment first
      const treatmentResponse = await request(app)
        .post(`/api/visits/${visitId}/treatments`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({
          name: 'Initial Treatment',
          quantity: 1,
          unitPrice: 100.00
        });

      const treatmentId = treatmentResponse.body.treatment.id;

      // Update treatment
      const updateData = {
        quantity: 3,
        unitPrice: 75.00
      };

      const response = await request(app)
        .patch(`/api/treatments/${treatmentId}`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.treatment).toMatchObject({
        quantity: 3,
        unitPrice: 75.00,
        lineTotal: 225.00
      });
    });

    it('should delete treatment', async () => {
      // Add treatment first
      const treatmentResponse = await request(app)
        .post(`/api/visits/${visitId}/treatments`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({
          name: 'To Delete',
          quantity: 1,
          unitPrice: 50.00
        });

      const treatmentId = treatmentResponse.body.treatment.id;

      // Delete treatment
      const response = await request(app)
        .delete(`/api/treatments/${treatmentId}`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .expect(200);

      expect(response.body.message).toBe('Treatment deleted successfully');
    });

    it('should return 403 when patient tries to add treatment', async () => {
      const treatmentData = {
        name: 'Unauthorized Treatment',
        quantity: 1,
        unitPrice: 100.00
      };

      const response = await request(app)
        .post(`/api/visits/${visitId}/treatments`)
        .set('Authorization', `Bearer ${patientToken}`)
        .send(treatmentData)
        .expect(403);

      expect(response.body.error).toBe('forbidden');
    });
  });
});