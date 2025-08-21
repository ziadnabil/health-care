import { Request, Response, NextFunction } from 'express';
import { AuthService } from '@/services/authService';
import { RegisterRequest, LoginRequest, RefreshTokenRequest, UpdateProfileRequest } from '@/utils/validation';
import { AuthenticatedRequest } from '@/middleware/auth';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const data: RegisterRequest = req.body;
      const tokens = await authService.register(data);
      
      res.status(201).json({
        message: 'User registered successfully',
        ...tokens
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data: LoginRequest = req.body;
      const tokens = await authService.login(data);
      
      res.json({
        message: 'Login successful',
        ...tokens
      });
    } catch (error) {
      next(error);
    }
  }

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const data: RefreshTokenRequest = req.body;
      const tokens = await authService.refreshAccessToken(data.refreshToken);
      
      res.json({
        message: 'Token refreshed successfully',
        ...tokens
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const data: RefreshTokenRequest = req.body;
      await authService.logout(data.refreshToken);
      
      res.json({ message: 'Logout successful' });
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await authService.getUserById(req.user.userId);
      res.json(user);
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data: UpdateProfileRequest = req.body;
      const cleanData: { fullName?: string; email?: string } = {};
      if (data.fullName !== undefined) cleanData.fullName = data.fullName;
      if (data.email !== undefined) cleanData.email = data.email;
      const user = await authService.updateUser(req.user.userId, cleanData);
      
      res.json({
        message: 'Profile updated successfully',
        user
      });
    } catch (error) {
      next(error);
    }
  }
}