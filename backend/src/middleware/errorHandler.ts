import { Request, Response, NextFunction } from 'express';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { AppError } from '@/utils/errors';
import { ApiError } from '@/types';
import pino from 'pino';

const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
});

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Log error
  logger.error({
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    userId: (req as any).user?.userId,
  }, 'Request error');

  // Handle known application errors
  if (error instanceof AppError) {
    const response: ApiError = {
      error: error.error,
      message: error.message,
      ...(error.details && { details: error.details }),
    };
    res.status(error.statusCode).json(response);
    return;
  }

  // Handle Prisma errors
  if (error instanceof PrismaClientKnownRequestError) {
    const response = handlePrismaError(error);
    res.status(response.statusCode).json({
      error: response.error,
      message: response.message,
    });
    return;
  }

  // Handle unexpected errors
  logger.error(error, 'Unexpected error');
  res.status(500).json({
    error: 'internal_server_error',
    message: 'An unexpected error occurred',
  });
};

function handlePrismaError(error: PrismaClientKnownRequestError): {
  statusCode: number;
  error: string;
  message: string;
} {
  switch (error.code) {
    case 'P2002':
      // Unique constraint violation
      const target = error.meta?.target as string[] | undefined;
      if (target?.includes('email')) {
        return {
          statusCode: 409,
          error: 'conflict',
          message: 'Email already exists',
        };
      }
      if (target?.includes('unique_active_visit_per_doctor') || 
          error.message?.includes('unique_active_visit_per_doctor')) {
        return {
          statusCode: 409,
          error: 'conflict',
          message: 'Doctor already has an active visit',
        };
      }
      return {
        statusCode: 409,
        error: 'conflict',
        message: 'Resource already exists',
      };

    case 'P2025':
      // Record not found
      return {
        statusCode: 404,
        error: 'not_found',
        message: 'Resource not found',
      };

    case 'P2003':
      // Foreign key constraint violation
      return {
        statusCode: 400,
        error: 'validation_error',
        message: 'Invalid reference to related resource',
      };

    default:
      logger.error({ prismaError: error }, 'Unhandled Prisma error');
      return {
        statusCode: 500,
        error: 'internal_server_error',
        message: 'Database operation failed',
      };
  }
}