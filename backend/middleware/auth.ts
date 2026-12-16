import type { NextFunction, Request, Response } from 'express';
import { db } from '../data/store.ts';
import { toPublicUser, verifyAuthToken } from '../services/authService.ts';
import type { PublicUser, UserRole } from '../types.ts';

declare global {
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function attachOptionalUser(req: Request, _res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (token) {
    const payload = verifyAuthToken(token);
    if (payload) {
      const user = db.getUserById(payload.sub);
      if (user) {
        req.user = toPublicUser(user);
      }
    }
  }
  next();
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const payload = verifyAuthToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  const user = db.getUserById(payload.sub);
  if (!user) {
    res.status(401).json({ error: 'Account not found. Please sign in again.' });
    return;
  }
  req.user = toPublicUser(user);
  next();
}

export function authorizeRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: `Access denied. This endpoint requires ${allowedRoles.join(' or ')} permissions.`,
      });
      return;
    }
    next();
  };
}
