
import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ethers } from 'ethers';
import { randomBytes } from 'crypto';

import User from '../models/User.model';
import { authenticate } from '../middleware/authenticate';

const router = Router();

const NONCE_EXPIRY_MS = 5 * 60 * 1000;
const JWT_EXPIRY = '30d';

// Generate a secure wallet login nonce
router.get('/nonce/:address', async (req: Request, res: Response) => {
  try {
    const address = ethers.getAddress(String(req.params.address || ''));
    const nonce = randomBytes(32).toString('hex');

    const user = await User.findOneAndUpdate(
      { walletAddress: address.toLowerCase() },
      {
        $set: {
          nonce,
          nonceExpiresAt: new Date(Date.now() + NONCE_EXPIRY_MS)
        }
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );

    if (!user) {
      return res.status(500).json({
        success: false,
        error: 'Unable to create wallet session'
      });
    }

    return res.json({
      success: true,
      address,
      nonce,
      message: `Sign this message to log in. Nonce: ${nonce}`
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: 'Invalid wallet address'
    });
  }
});

// Wallet signature login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { address: rawAddress, signature } = req.body || {};

    if (!rawAddress || !signature) {
      return res.status(400).json({
        success: false,
        error: 'Wallet address and signature are required'
      });
    }

    if (typeof signature !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Invalid signature'
      });
    }

    let address: string;

    try {
      address = ethers.getAddress(String(rawAddress));
    } catch {
      return res.status(400).json({
        success: false,
        error: 'Invalid wallet address'
      });
    }

    const user = await User.findOne({
      walletAddress: address.toLowerCase()
    });

    if (!user || !user.nonce || !user.nonceExpiresAt) {
      return res.status(401).json({
        success: false,
        error: 'Nonce missing. Request a new nonce first.'
      });
    }

    if (user.nonceExpiresAt.getTime() <= Date.now()) {
      user.nonce = undefined;
      user.nonceExpiresAt = undefined;
      await user.save();

      return res.status(401).json({
        success: false,
        error: 'Nonce expired. Please request a new nonce.'
      });
    }

    const expectedMessage =
      `Sign this message to log in. Nonce: ${user.nonce}`;

    let signer: string;

    try {
      signer = ethers.verifyMessage(expectedMessage, signature);
    } catch {
      return res.status(401).json({
        success: false,
        error: 'Invalid wallet signature'
      });
    }

    if (signer.toLowerCase() !== address.toLowerCase()) {
      return res.status(401).json({
        success: false,
        error: 'Wallet signature verification failed'
      });
    }

    // Atomically consume nonce to prevent replay and concurrent reuse
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        nonce: user.nonce,
        nonceExpiresAt: { $gt: new Date() }
      },
      {
        $unset: {
          nonce: 1,
          nonceExpiresAt: 1
        },
        $set: {
          lastLogin: new Date()
        }
      },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(401).json({
        success: false,
        error: 'Nonce expired or already used. Please try again.'
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.trim().length === 0) {
      console.error('JWT_SECRET is not configured');

      return res.status(500).json({
        success: false,
        error: 'Authentication service is not configured'
      });
    }

    const token = jwt.sign(
      {
        userId: updatedUser._id.toString(),
        walletAddress: updatedUser.walletAddress
      },
      secret,
      { expiresIn: JWT_EXPIRY }
    );

    return res.json({
      success: true,
      token,
      user: {
        walletAddress: updatedUser.walletAddress,
        userId: updatedUser._id,
        username: updatedUser.username || null,
        email: updatedUser.email || null,
        tradeCount: updatedUser.tradeCount || 0,
        totalVolume: updatedUser.totalVolume || 0,
        createdAt: updatedUser.createdAt,
        lastLogin: updatedUser.lastLogin
      }
    });
  } catch (error) {
    console.error('Auth login error:', error);

    return res.status(500).json({
      success: false,
      error: 'Login failed. Please try again.'
    });
  }
});

// Get current authenticated user profile
router.get('/me', authenticate, async (req: Request, res: Response) => {
  try {
    const walletAddress = (req as any).user?.walletAddress;

    if (!walletAddress) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const user = await User.findOne({
      walletAddress: String(walletAddress).toLowerCase()
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    return res.json({
      success: true,
      user: {
        walletAddress: user.walletAddress,
        userId: user._id,
        username: user.username || null,
        email: user.email || null,
        tradeCount: user.tradeCount || 0,
        totalVolume: user.totalVolume || 0,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }
    });
  } catch (error) {
    console.error('Auth profile error:', error);

    return res.status(500).json({
      success: false,
      error: 'Failed to fetch user profile'
    });
  }
});

export default router;
