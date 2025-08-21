import { ApiError } from '@/types';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly error: string;
  public readonly details?: ApiError['details'];

  constructor(
    statusCode: number,
    error: string,
    message: string,
    details?: ApiError['details']
  ) {
    super(message);
    this.statusCode = statusCode;
    this.error = error;
    this.details = details;
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string = 'Validation failed', details?: ApiError['details']) {
    super(400, 'validation_error', message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(401, 'unauthorized', message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Insufficient permissions') {
    super(403, 'forbidden', message);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(404, 'not_found', message);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource conflict') {
    super(409, 'conflict', message);
  }
}

export class UnprocessableError extends AppError {
  constructor(message: string = 'Unprocessable entity') {
    super(422, 'unprocessable', message);
  }
}