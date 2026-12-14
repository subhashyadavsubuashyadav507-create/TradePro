
import mongoose, { Schema, Document } from 'mongoose';

export interface ITrade extends Document {
  userId: string;
  walletAddress?: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  price: number;
  quantity: number;
  tradeHash?: string;
  transactionHash?: string;
  blockNumber?: number;
  status: 'DEMO' | 'PENDING' | 'VERIFIED' | 'FAILED';
  verifiedAt?: Date;
  createdAt: Date;
}

const TradeSchema: Schema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
      trim: true
    },
    walletAddress: {
      type: String,
      lowercase: true,
      trim: true,
      index: true
    },
    symbol: {
      type: String,
      required: true,
      enum: ['BTC/USD', 'ETH/USD', 'SOL/USD']
    },
    side: {
      type: String,
      enum: ['BUY', 'SELL'],
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    quantity: {
      type: Number,
      required: true,
      min: 0
    },
    tradeHash: {
      type: String,
      unique: true,
      sparse: true,
      index: true
    },
    transactionHash: {
      type: String
    },
    blockNumber: {
      type: Number,
      min: 0
    },
    status: {
      type: String,
      enum: ['DEMO', 'PENDING', 'VERIFIED', 'FAILED'],
      default: 'DEMO',
      required: true,
      index: true
    },
    verifiedAt: {
      type: Date
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

TradeSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model<ITrade>('Trade', TradeSchema);
