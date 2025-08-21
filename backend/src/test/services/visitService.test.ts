import { VisitService } from '@/services/visitService';
import { UserRole, VisitStatus } from '@/types';
import { NotFoundError, ConflictError, UnprocessableError } from '@/utils/errors';
import { 
  cleanTestData, 
  createTestDoctor, 
  createTestPatient, 
  createTestVisit,
  createTestTreatment
} from '../helpers/testUtils';

describe('VisitService', () => {
  let visitService: VisitService;
  let doctor: any;
  let patient: any;

  beforeAll(() => {
    visitService = new VisitService();
  });

  beforeEach(async () => {
    await cleanTestData();
    // Create test data with unique emails to avoid conflicts
    doctor = await createTestDoctor();  // This should auto-generate unique email
    patient = await createTestPatient(); // This should auto-generate unique email
    
    // Verify test data was created properly
    expect(doctor).toHaveProperty('id');
    expect(doctor.role).toBe(UserRole.DOCTOR);
    expect(patient).toHaveProperty('id');
    expect(patient.role).toBe(UserRole.PATIENT);
  });

  describe('createVisit', () => {
    it('should create a visit successfully', async () => {
      const visitData = {
        doctorId: doctor.id,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow
      };

      const visit = await visitService.createVisit(patient.id, visitData);

      expect(visit).toMatchObject({
        patientId: patient.id,
        doctorId: doctor.id,
        status: VisitStatus.SCHEDULED
      });
      expect(visit).toHaveProperty('patient');
      expect(visit).toHaveProperty('doctor');
    });

    it('should throw NotFoundError for non-existent doctor', async () => {
      const visitData = {
        doctorId: 'non-existent-id',
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      };

      await expect(visitService.createVisit(patient.id, visitData))
        .rejects.toThrow(NotFoundError);
    });

    it('should throw UnprocessableError for past scheduled time', async () => {
      const visitData = {
        doctorId: doctor.id,
        scheduledAt: new Date(Date.now() - 24 * 60 * 60 * 1000) // Yesterday
      };

      await expect(visitService.createVisit(patient.id, visitData))
        .rejects.toThrow(UnprocessableError);
    });
  });

  describe('startVisit', () => {
    it('should start a scheduled visit successfully', async () => {
      const visit = await createTestVisit(patient.id, doctor.id, VisitStatus.SCHEDULED);

      const startedVisit = await visitService.startVisit(visit.id, doctor.id);

      expect(startedVisit.status).toBe(VisitStatus.IN_PROGRESS);
      expect(startedVisit.startedAt).toBeDefined();
    });

    it('should throw ConflictError if doctor has active visit', async () => {
      // Create an in-progress visit
      await createTestVisit(patient.id, doctor.id, VisitStatus.IN_PROGRESS);
      
      // Try to start another visit
      const scheduledVisit = await createTestVisit(patient.id, doctor.id, VisitStatus.SCHEDULED);

      await expect(visitService.startVisit(scheduledVisit.id, doctor.id))
        .rejects.toThrow(ConflictError);
    });

    it('should throw UnprocessableError for non-scheduled visit', async () => {
      const visit = await createTestVisit(patient.id, doctor.id, VisitStatus.COMPLETED);

      await expect(visitService.startVisit(visit.id, doctor.id))
        .rejects.toThrow(UnprocessableError);
    });
  });

  describe('completeVisit', () => {
    it('should complete visit with treatments successfully', async () => {
      const visit = await createTestVisit(patient.id, doctor.id, VisitStatus.IN_PROGRESS);
      await createTestTreatment(visit.id);

      const completedVisit = await visitService.completeVisit(visit.id, doctor.id);

      expect(completedVisit.status).toBe(VisitStatus.COMPLETED);
      expect(completedVisit.endedAt).toBeDefined();
    });

    it('should throw UnprocessableError when completing visit without treatments', async () => {
      const visit = await createTestVisit(patient.id, doctor.id, VisitStatus.IN_PROGRESS);

      await expect(visitService.completeVisit(visit.id, doctor.id))
        .rejects.toThrow(UnprocessableError);
    });

    it('should throw UnprocessableError for non-in-progress visit', async () => {
      const visit = await createTestVisit(patient.id, doctor.id, VisitStatus.SCHEDULED);

      await expect(visitService.completeVisit(visit.id, doctor.id))
        .rejects.toThrow(UnprocessableError);
    });
  });

  describe('getVisits', () => {
    it('should return patient visits when mine=true', async () => {
      await createTestVisit(patient.id, doctor.id);
      
      const result = await visitService.getVisits(patient.id, UserRole.PATIENT, {
        mine: true,
        doctor: false,
        page: 1,
        pageSize: 10
      });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].patientId).toBe(patient.id);
    });

    it('should return doctor visits when doctor=true', async () => {
      await createTestVisit(patient.id, doctor.id);
      
      const result = await visitService.getVisits(doctor.id, UserRole.DOCTOR, {
        mine: false,
        doctor: true,
        page: 1,
        pageSize: 10
      });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].doctorId).toBe(doctor.id);
    });
  });
});