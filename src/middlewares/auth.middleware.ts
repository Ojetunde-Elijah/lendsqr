import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config';

export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: missing token' });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify and attach fully-typed user payload to req.user (defined in src/types/express.d.ts)
    const payload = jwt.verify(token, config.jwtSecret) as { userId: number; email: string };
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized: invalid token' });
  }
};
