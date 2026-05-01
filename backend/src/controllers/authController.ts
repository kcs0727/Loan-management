import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserModel, type Role } from '../models/User';
import { HttpError } from '../utils/httpError';
import type { SignOptions } from 'jsonwebtoken';

function signToken(userId: string, role: Role, email: string): string {
  return jwt.sign({ sub: userId, role, email }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn']
  });
}

function authResponse(user: { _id: { toString(): string }; name: string; email: string; role: Role; createdAt?: Date }) {
  return {
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt?.toISOString() ?? null
    }
  };
}

export async function register(request: Request, response: Response): Promise<void> {
  const { name, email, password } = request.body as { name?: string; email?: string; password?: string };

  if (!name || !email || !password) {
    throw new HttpError(400, 'Name, email, and password are required');
  }

  const existingUser = await UserModel.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new HttpError(409, 'An account already exists for this email');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await UserModel.create({ name, email, passwordHash, role: 'BORROWER' });
  const token = signToken(String(user._id), user.role, user.email);

  const cookieOptions = {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? ('none' as const) : ('lax' as const)
  };

  response
    .cookie('token', token, cookieOptions)
    .status(201)
    .json({
      ...authResponse(user),
      token
    });
}

export async function login(request: Request, response: Response): Promise<void> {
  const { email, password } = request.body as { email?: string; password?: string };

  if (!email || !password) {
    throw new HttpError(400, 'Email and password are required');
  }

  const user = await UserModel.findOne({ email: email.toLowerCase() });
  if (!user || !user.isActive) {
    throw new HttpError(401, 'Invalid credentials');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new HttpError(401, 'Invalid credentials');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(String(user._id), user.role, user.email);
  const cookieOptions = {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? ('none' as const) : ('lax' as const)
  };

  response
    .cookie('token', token, cookieOptions)
    .json({
      ...authResponse(user),
      token
    });
}

export async function logout(_request: Request, response: Response): Promise<void> {
  const cookieOptions = {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? ('none' as const) : ('lax' as const)
  };

  response.clearCookie('token', cookieOptions).json({ message: 'Logged out' });
}

export async function me(request: Request, response: Response): Promise<void> {
  const user = await UserModel.findById(request.user?.id).select('name email role borrowerProfile lastLoginAt createdAt').lean();
  if (!user) {
    throw new HttpError(401, 'Authentication required');
  }

  response.json({
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      borrowerProfile: user.borrowerProfile ?? null,
      lastLoginAt: user.lastLoginAt ?? null,
      createdAt: user.createdAt ?? null
    }
  });
}
