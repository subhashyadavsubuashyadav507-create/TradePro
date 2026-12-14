
import { Router, Request, Response } from 'express';
import { Types } from 'mongoose';
import { authenticate, AuthenticatedRequest } from '../middleware/authenticate';
import { BlockchainService } from '../services/blockchain.service';
import Trade from '../models/Trade.model';
import User from '../models/User.model';

const router = Router();

let blockchainService: BlockchainService | null = null;

try {
  blockchainService = new BlockchainService();
} catch (error) {
  console.warn('Read-only blockchain service unavailable:', error);
}

const VALID_SYMBOLS = new Set([
  'BTC/USD',
  'ETH/USD',
  'SOL/USD'
]);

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
      : 0
  };
}

function validateTrade(body: any): string | null {
  if (!body || typeof body !== 'object') {
    return 'Invalid trade request';
  }

  if (!VALID_SYMBOLS.has(body.symbol)) {
    return 'Unsupported trading symbol';
  }

  if (!VALID_SIDES.has(body.side)) {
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
    !Number.isFinite(body.quantity) ||
    body.quantity <= 0 ||
    body.quantity > 1_000_000
  ) {
    return 'Invalid demo quantity';
  }

  return null;
}

// Basic health check
router.get('/test', (_req: Request, res: Response) => {
  return res.json({
    success: true,
    message: 'India Trade Pro demo trade routes are working',
    mode: 'DEMO'
  });
});

// Create a demo trade. This does not execute a real order.
router.post('/verify', authenticate, async (req: Request, res: Response) => {
  try {
    const user = getUser(req);
    const userId = getOwnerId(req);

    if (!user || !userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const validationError = validateTrade(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        error: validationError
      });
    }

    const walletAddress = user.walletAddress.toLowerCase();

    const trade = await Trade.create({
      userId,
      walletAddress,
      symbol: req.body.symbol,
      side: req.body.side,
      price: req.body.price,
      quantity: req.body.quantity,
      status: 'DEMO'
    });

    await User.findOneAndUpdate(
      { walletAddress },
      {
        $set: { lastLogin: new Date() },
        $setOnInsert: {
          walletAddress,
          createdAt: new Date()
        },
        $inc: {
          tradeCount: 1,
          totalVolume: req.body.price * req.body.quantity
        }
      },
      { upsert: true }
    );

    return res.status(201).json({
      success: true,
      mode: 'DEMO',
      message: 'Demo trade record created. No real order or payment was made.',
      data: {
        trade
      }
    });
  } catch (error) {
    console.error('Demo trade creation failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not create demo trade'
    });
  }
});

// Get only the authenticated user's trade history.
router.get('/history', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = getOwnerId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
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
          hasMore: offset + limit < total
        }
      }
    });
  } catch (error) {
    console.error('Trade history failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not load trade history'
    });
  }
});

// Backward-compatible history URL, but only for the logged-in owner.
router.get('/history/:userId', authenticate, async (req: Request, res: Response) => {
  const ownerId = getOwnerId(req);
  const requestedId = req.params.userId;

  if (!ownerId || requestedId !== ownerId) {
    return res.status(403).json({
      success: false,
      error: 'You can only access your own trade history'
    });
  }

  const { limit, offset } = parsePagination(req);

  try {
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
          hasMore: offset + limit < total
        }
      }
    });
  } catch (error) {
    console.error('Trade history failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not load trade history'
    });
  }
});

// Get trades for the authenticated user's own wallet only.
router.get('/wallet/:walletAddress', authenticate, async (req: Request, res: Response) => {
  const user = getUser(req);

  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }

  const requestedWallet = req.params.walletAddress.toLowerCase();
  const ownWallet = user.walletAddress.toLowerCase();

  if (requestedWallet !== ownWallet) {
    return res.status(403).json({
      success: false,
      error: 'You can only access your own wallet trades'
    });
  }

  try {
    const { limit, offset } = parsePagination(req);

    const trades = await Trade.find({ walletAddress: ownWallet })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);

    const total = await Trade.countDocuments({
      walletAddress: ownWallet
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
          hasMore: offset + limit < total
        }
      }
    });
  } catch (error) {
    console.error('Wallet trades failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not load wallet trades'
    });
  }
});

// Read-only blockchain proof lookup.
router.get('/proof/:tradeHash', async (req: Request, res: Response) => {
  if (!blockchainService) {
    return res.status(503).json({
      success: false,
      error: 'Blockchain lookup is unavailable'
    });
  }

  try {
    const proof = await blockchainService.getTradeProof(
      req.params.tradeHash
    );

    return res.json({
      success: true,
      data: { blockchain: proof }
    });
  } catch (error) {
    console.error('Trade proof lookup failed:', error);

    return res.status(400).json({
      success: false,
      error: 'Could not retrieve blockchain proof'
    });
  }
});

router.get('/verified/:tradeHash', async (req: Request, res: Response) => {
  if (!blockchainService) {
    return res.status(503).json({
      success: false,
      error: 'Blockchain lookup is unavailable'
    });
  }

  try {
    const isVerified = await blockchainService.isTradeVerified(
      req.params.tradeHash
    );

    return res.json({
      success: true,
      data: {
        tradeHash: req.params.tradeHash,
        isVerified
      }
    });
  } catch (error) {
    console.error('Verification lookup failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not check blockchain verification'
    });
  }
});

// Authenticated database statistics.
router.get('/stats', authenticate, async (req: Request, res: Response) => {
  if (!getUser(req)) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }

  try {
    const totalTrades = await Trade.countDocuments();
    const totalUsers = await User.countDocuments();

    const volumeStats = await Trade.aggregate([
      {
        $group: {
          _id: null,
          totalVolume: {
            $sum: { $multiply: ['$price', '$quantity'] }
          },
          avgPrice: { $avg: '$price' },
          totalQuantity: { $sum: '$quantity' }
        }
      }
    ]);

    return res.json({
      success: true,
      mode: 'DEMO',
      data: {
        totalTrades,
        totalUsers,
        volume: volumeStats[0] || {
          totalVolume: 0,
          avgPrice: 0,
          totalQuantity: 0
        }
      }
    });
  } catch (error) {
    console.error('Trade statistics failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not load statistics'
    });
  }
});

// Get one trade only if it belongs to the authenticated user.
router.get('/:tradeId', authenticate, async (req: Request, res: Response) => {
  const userId = getOwnerId(req);

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }

  if (!Types.ObjectId.isValid(req.params.tradeId)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid trade ID'
    });
  }

  try {
    const trade = await Trade.findOne({
      _id: req.params.tradeId,
      userId
    });

    if (!trade) {
      return res.status(404).json({
        success: false,
        error: 'Trade not found'
      });
    }

    return res.json({
      success: true,
      mode: 'DEMO',
      data: trade
    });
  } catch (error) {
    console.error('Trade lookup failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Could not load trade'
    });
  }
});

export default router;
