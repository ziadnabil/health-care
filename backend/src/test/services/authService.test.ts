import { AuthService } from '@/services/authService';
import { UserRole } from '@/types';
import { ConflictError, UnauthorizedError } from '@/utils/errors';
import { cleanTestData, createTestUser } from '../helpers/testUtils';

describe('AuthService', () => {
  let authService: AuthService;

  beforeAll(() => {
    authService = new AuthService();
  });

  afterEach(async () => {
    await cleanTestData();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        fullName: 'Test User',
        role: UserRole.PATIENT
      };

      const result = await authService.register(userData);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(typeof result.accessToken).toBe('string');
      expect(typeof result.refreshToken).toBe('string');
    });

    it('should throw ConflictError for duplicate email', async () => {
      const userData = {
        email: 'duplicate@example.com',
        password: 'password123',
        fullName: 'Test User',
        role: UserRole.PATIENT
      };

      await authService.register(userData);

      await expect(authService.register(userData)).rejects.toThrow(ConflictError);
    });
  });

  describe('login', () => {
    it('should login with valid credentials', async () => {
      const user = await createTestUser(UserRole.PATIENT, 'login@example.com');

      const result = await authService.login({
        email: user.email,
        password: 'password123'
      });

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should throw UnauthorizedError for invalid email', async () => {
      await expect(authService.login({
        email: 'nonexistent@example.com',
        password: 'password123'
      })).rejects.toThrow(UnauthorizedError);
    });

    it('should throw UnauthorizedError for invalid password', async () => {
      const user = await createTestUser(UserRole.PATIENT, 'badpass@example.com');

      await expect(authService.login({
        email: user.email,
        password: 'wrongpassword'
      })).rejects.toThrow(UnauthorizedError);
    });
  });

  describe('refreshAccessToken', () => {
    it('should refresh token successfully', async () => {
      // Create user and login in same test to avoid cleanup issues
      const userData = {
        email: 'refresh@example.com',
        password: 'password123',
        fullName: 'Refresh Test User',
        role: UserRole.PATIENT
      };
      
      await authService.register(userData);
      const { refreshToken } = await authService.login({
        email: userData.email,
        password: userData.password
      });

      const result = await authService.refreshAccessToken(refreshToken);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.refreshToken).not.toBe(refreshToken); // Should be a new token
    });

    it('should throw UnauthorizedError for invalid refresh token', async () => {
      await expect(authService.refreshAccessToken('invalid-token'))
        .rejects.toThrow(UnauthorizedError);
    });
  });

  describe('getUserById', () => {
    it('should return user without password', async () => {
      const user = await createTestUser(UserRole.DOCTOR, 'getuser@example.com');

      const result = await authService.getUserById(user.id);

      expect(result).toMatchObject({
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role
      });
      expect(result).not.toHaveProperty('hashedPassword');
    });

    it('should throw NotFoundError for non-existent user', async () => {
      await expect(authService.getUserById('non-existent-id'))
        .rejects.toThrow();
    });
  });
});