import type { NextFunction, Request, Response } from 'express';
import type { Role } from '../models/User';
import { HttpError } from '../utils/httpError';

export function authorize(...allowedRoles: Role[]) {
  return (request: Request, _response: Response, next: NextFunction): void => {
    if (!request.user) {
      next(new HttpError(401, 'Authentication required'));
      return;
    }

    if (!allowedRoles.includes(request.user.role)) {
      next(new HttpError(403, 'You do not have access to this resource'));
      return;
    }

    next();
  };
}
