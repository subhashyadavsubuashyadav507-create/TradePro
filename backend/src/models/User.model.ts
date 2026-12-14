
import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  walletAddress: string;
  username?: string;
  email?: string;
  tradeCount: number;
  totalVolume: number;
  nonce?: string;
  nonceExpiresAt?: Date;
  createdAt: Date;
  lastLogin: Date;
}

const UserSchema: Schema = new Schema(
  {
    walletAddress: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
      trim: true
    },
    username: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      lowercase: true,
      trim: true
    },
    tradeCount: {
      type: Number,
      default: 0,
      min: 0
    },
    totalVolume: {
      type: Number,
      default: 0,
      min: 0
    },
    nonce: {
      type: String,
      default: undefined
    },
    nonceExpiresAt: {
      type: Date,
      default: undefined
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    lastLogin: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: false,
    versionKey: false
  }
);

export default mongoose.model<IUser>('User', UserSchema);
