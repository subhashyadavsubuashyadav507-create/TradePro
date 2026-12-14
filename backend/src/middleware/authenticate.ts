
import {
  Request,
  Response,
  NextFunction
} from 'express';
import jwt from 'jsonwebtoken';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId?: string;
    walletAddress: string;
    iat?: number;
    exp?: number;
  };
}

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authReq = req as AuthenticatedRequest;
  const header = req.headers.authorization;

  if (!header) {
    res.status(401).json({
      success: false,
      error: 'Authorization header missing'
    });
    return;
  }

  const parts = header.split(' ');

  if (
    parts.length !== 2 ||
    parts[0] !== 'Bearer' ||
    !parts[1]
  ) {
    res.status(401).json({
      success: false,
      error: 'Invalid authorization format'
    });
    return;
  }

  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    console.error('JWT_SECRET is missing or too short');

    res.status(500).json({
      success: false,
      error: 'Authentication service is not configured'
    });
    return;
  }

  try {
    const payload = jwt.verify(parts[1], secret);

    if (
      typeof payload === 'string' ||
      typeof payload.walletAddress !== 'string' ||
      !payload.walletAddress
    ) {
      res.status(401).json({
        success: false,
        error: 'Invalid authentication token'
      });
      return;
    }

    authReq.user = {
      walletAddress: payload.walletAddress.toLowerCase(),
      userId:
        typeof payload.userId === 'string'
          ? payload.userId
          : undefined,
      iat: payload.iat,
      exp: payload.exp
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      error: 'Invalid or expired authentication token'
    });
  }
}
