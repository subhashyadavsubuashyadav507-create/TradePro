
import { Router, Request, Response } from 'express';
import { Types } from 'mongoose';
import { authenticate, AuthenticatedRequest } from '../middleware/authenticate';
import Trade from '../models/Trade.model';
import { VALID_STOCK_SYMBOLS } from '../models/Trade.model';
import User from '../models/User.model';

const router = Router();

const VALID_SYMBOLS = new Set<string>(VALID_STOCK_SYMBOLS);
const VALID_SIDES = new Set(['BUY', 'SELL']);

function getUser(req: Request) {
  return (req as AuthenticatedRequest).user;
}

function getOwnerId(req: Request): string | null {
  const user = getUser(req);

  if (!user) return null;

  return user.userId || user.walletAddress.toLowerCase();
}

function parsePagination(req: Request) {
  const limitValue = Number(req.query.limit);
  const offsetValue = Number(req.query.offset);

  return {
    limit: Number.isInteger(limitValue) && limitValue > 0
      ? Math.min(limitValue, 100)
      : 50,
    offset: Number.isInteger(offsetValue) && offsetValue >= 0
      ? offsetValue
      : 0,
  };
}

function validateTrade(body: any): string | null {
  if (!body || typeof body !== 'object') {
    return 'Invalid trade request';
  }

  if (
    typeof body.symbol !== 'string' ||
    !VALID_SYMBOLS.has(body.symbol.trim().toUpperCase())
  ) {
    return 'Unsupported Indian stock symbol';
  }

  if (
    typeof body.side !== 'string' ||
    !VALID_SIDES.has(body.side.toUpperCase())
  ) {
    return 'Side must be BUY or SELL';
  }

  if (
    typeof body.price !== 'number' ||
    !Number.isFinite(body.price) ||
    body.price <= 0 ||
    body.price > 10_000_000
  ) {
    return 'Invalid demo price';
  }

  if (
    typeof body.quantity !== 'number' ||
    !Number.isInteger(body.quantity) ||
    body.quantity <= 0 ||
    body.quantity > 1_000_000
  ) {
    return 'Invalid demo quantity';
  }

  return null;
}

// Demo API health check
router.get('/test', (_req: Request, res: Response) => {
  return res.json({
    success: true,
    message: 'India Trade Pro Indian stock demo routes are working',
    mode: 'DEMO',
  });
});

// Create a demo trade. No real order or payment is executed.
router.post('/verify', authenticate, async (req: Request, res: Response) => {
  try {
    const user = getUser(req);
    const userId = getOwnerId(req);

    if (!user || !userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
    }

    const validationError = validateTrade(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        error: validationError,
      });
    }

    const walletAddress = user.walletAddress.toLowerCase();

    const trade = await Trade.create({
      userId,
      walletAddress,
      symbol: req.body.symbol.trim().toUpperCase(),
      side: req.body.side.toUpperCase(),
      price: req.body.price,
      quantity: req.body.quantity,
      status: 'DEMO',
    });

    await User.findOneAndUpdate(
      { walletAddress },
      {
        $set: { lastLogin: new Date() },
        $setOnInsert: {
          walletAddress,
          createdAt: new Date(),
        },
        $inc: {
          tradeCount: 1,
          totalVolume: req.body.price * req.body.quantity,
        },
      },
      { upsert: true }
    );

    return res.status(201).json({
      success: true,
      mode: 'DEMO',
      message: 'Demo trade record created. No real order or payment was made.',
      data: { trade },
    });
  } catch (error) {
    console.error('Demo trade creation failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not create demo trade',
    });
  }
});

// Get authenticated user's own trade history.
router.get('/history', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = getOwnerId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
    }

    const { limit, offset } = parsePagination(req);

    const trades = await Trade.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);

    const total = await Trade.countDocuments({ userId });

    return res.json({
      success: true,
      mode: 'DEMO',
      data: {
        trades,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      },
    });
  } catch (error) {
    console.error('Trade history failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not load trade history',
    });
  }
});

// Backward-compatible history route, restricted to the authenticated owner.
router.get('/history/:userId', authenticate, async (req: Request, res: Response) => {
  const ownerId = getOwnerId(req);

  if (!ownerId || req.params.userId !== ownerId) {
    return res.status(403).json({
      success: false,
      error: 'You can only access your own trade history',
    });
  }

  try {
    const { limit, offset } = parsePagination(req);

    const trades = await Trade.find({ userId: ownerId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);

    const total = await Trade.countDocuments({ userId: ownerId });

    return res.json({
      success: true,
      mode: 'DEMO',
      data: {
        trades,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      },
    });
  } catch (error) {
    console.error('Trade history failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not load trade history',
    });
  }
});

// Get only the authenticated user's wallet trades.
router.get('/wallet/:walletAddress', authenticate, async (req: Request, res: Response) => {
  const user = getUser(req);

  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
    });
  }

  const requestedWallet = String(req.params.walletAddress).toLowerCase();
  const ownWallet = user.walletAddress.toLowerCase();

  if (requestedWallet !== ownWallet) {
    return res.status(403).json({
      success: false,
      error: 'You can only access your own wallet trades',
    });
  }

  try {
    const { limit, offset } = parsePagination(req);

    const trades = await Trade.find({ walletAddress: ownWallet })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);

    const total = await Trade.countDocuments({
      walletAddress: ownWallet,
    });

    return res.json({
      success: true,
      mode: 'DEMO',
      data: {
        trades,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      },
    });
  } catch (error) {
    console.error('Wallet trades failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not load wallet trades',
    });
  }
});

// User-specific demo statistics only.
router.get('/stats', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = getOwnerId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
    }

    const [totalTrades, volumeStats] = await Promise.all([
      Trade.countDocuments({ userId }),
      Trade.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: null,
            totalVolume: {
              $sum: { $multiply: ['$price', '$quantity'] },
            },
            avgPrice: { $avg: '$price' },
            totalQuantity: { $sum: '$quantity' },
          },
        },
      ]),
    ]);

    return res.json({
      success: true,
      mode: 'DEMO',
      data: {
        totalTrades,
        volume: volumeStats[0] || {
          totalVolume: 0,
          avgPrice: 0,
          totalQuantity: 0,
        },
      },
    });
  } catch (error) {
    console.error('Trade statistics failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not load statistics',
    });
  }
});

// Get one trade belonging to the authenticated user.
router.get('/:tradeId', authenticate, async (req: Request, res: Response) => {
  const userId = getOwnerId(req);

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
    });
  }

  const tradeId = String(req.params.tradeId);

  if (!Types.ObjectId.isValid(tradeId)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid trade ID',
    });
  }

  try {
    const trade = await Trade.findOne({
      _id: tradeId,
      userId,
    });

    if (!trade) {
      return res.status(404).json({
        success: false,
        error: 'Trade not found',
      });
    }

    return res.json({
      success: true,
      mode: 'DEMO',
      data: trade,
    });
  } catch (error) {
    console.error('Trade lookup failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not load trade',
    });
  }
});

export default router;
