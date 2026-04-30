import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserModel, type Role } from '../models/User';
import { HttpError } from '../utils/httpError';

type JwtPayload = {
  sub: string;
  role: Role;
  email: string;
};

export async function authenticate(request: Request, _response: Response, next: NextFunction): Promise<void> {
  try {
    const headerToken = request.headers.authorization?.startsWith('Bearer ')
      ? request.headers.authorization.slice(7)
      : undefined;
    const cookieToken = request.cookies?.token as string | undefined;
    const token = headerToken ?? cookieToken;

    if (!token) {
      throw new HttpError(401, 'Authentication required');
    }

    const payload = jwt.verify(token, env.jwtSecret) as JwtPayload;
    const user = await UserModel.findById(payload.sub).lean();

    if (!user || !user.isActive) {
      throw new HttpError(401, 'Invalid or expired session');
    }

    request.user = {
      id: String(user._id),
      role: user.role,
      email: user.email
    };

    next();
  } catch (error) {
    next(error);
  }
}
