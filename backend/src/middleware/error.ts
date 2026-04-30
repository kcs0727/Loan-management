import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';

export function notFound(request: Request, _response: Response, next: NextFunction): void {
  next(new HttpError(404, `Route not found: ${request.method} ${request.originalUrl}`));
}

export function errorHandler(error: unknown, _request: Request, response: Response, _next: NextFunction): void {
  if (error instanceof HttpError) {
    response.status(error.statusCode).json({ message: error.message, details: error.details ?? null });
    return;
  }

  console.error(error);
  response.status(500).json({ message: 'Internal server error' });
}
