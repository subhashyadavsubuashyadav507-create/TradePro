
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthenticatedRequest extends Request {
  user?: {
    walletAddress: string;
    iat?: number;
    exp?: number;
  };
}

export function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({
      success: false,
      error: 'Authorization header missing'
    });
  }

  const parts = header.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return res.status(401).json({
      success: false,
      error: 'Invalid authorization format'
    });
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    console.error('JWT_SECRET is not configured');

    return res.status(500).json({
      success: false,
      error: 'Server authentication configuration error'
    });
  }

  try {
    const payload = jwt.verify(parts[1], secret);

    if (
      typeof payload === 'string' ||
      typeof payload.walletAddress !== 'string'
    ) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token payload'
      });
    }

    req.user = {
      walletAddress: payload.walletAddress,
      iat: payload.iat,
      exp: payload.exp
    };

    return next();
  } catch {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token'
    });
  }
}
