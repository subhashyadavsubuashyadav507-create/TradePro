
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import tradeRoutes from './routes/trade.routes';
import authRoutes from './routes/auth.routes';
import faucetRoutes from './routes/faucet.routes';

import {
  connectDatabase,
  closeDatabase
} from './services/database.service';

import { WebSocketService } from './services/websocket.service';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const PORT = Number(process.env.PORT) || 5000;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  console.error('FATAL: JWT_SECRET must contain at least 32 characters.');
  process.exit(1);
}

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  'https://india-trade-pro-app.vercel.app',
  ...(process.env.FRONTEND_URL
    ? [process.env.FRONTEND_URL]
    : [])
];

app.disable('x-powered-by');

app.use(helmet());

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origin not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false
}));

app.use(express.json({ limit: '100kb' }));

const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false
});

const tradeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false
});

const faucetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false
});

const wsService = new WebSocketService(server);
app.set('wsService', wsService);

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'India Trade Pro API is running'
  });
});

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'OK'
  });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/trades', tradeLimiter, tradeRoutes);
app.use('/api/faucet', faucetLimiter, faucetRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: 'API route not found'
  });
});

app.use((
  error: Error,
  _req: express.Request,
  res: express.Response,
  _next: express.NextFunction
) => {
  console.error('Server error:', error.message);

  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

let shuttingDown = false;

const shutdown = async () => {
  if (shuttingDown) return;

  shuttingDown = true;
  console.log('Shutting down India Trade Pro...');

  const forceExit = setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);

  forceExit.unref();

  try {
    wsService.cleanup();

    if (server.listening) {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    await closeDatabase();

    clearTimeout(forceExit);
    console.log('Shutdown completed');
    process.exit(0);
  } catch (error) {
    console.error('Shutdown error:', error);
    process.exit(1);
  }
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

const startServer = async () => {
  try {
    await connectDatabase();

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`India Trade Pro API running on port ${PORT}`);
      console.log('WebSocket server ready');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    await closeDatabase().catch(() => {});
    process.exit(1);
  }
};

startServer();
