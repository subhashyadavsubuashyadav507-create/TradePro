
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

const options: mongoose.ConnectOptions = {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
  family: 4,
  maxPoolSize: 10,
  minPoolSize: 1,
  retryWrites: true,
  retryReads: true
};

let connectionPromise: Promise<typeof mongoose> | null = null;

export const connectDatabase = async (): Promise<typeof mongoose> => {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured');
  }

  if (mongoose.connection.readyState === 1) {
    console.log('MongoDB already connected');
    return mongoose;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  console.log('Connecting to MongoDB...');

  connectionPromise = mongoose.connect(MONGODB_URI, options);

  try {
    const db = await connectionPromise;

    console.log('MongoDB connected successfully');

    return db;
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    throw error;
  } finally {
    connectionPromise = null;
  }
};

// MongoDB connection events
mongoose.connection.on('connected', () => {
  console.log('MongoDB connection established');
});

mongoose.connection.on('error', (error) => {
  console.error('MongoDB connection error:', error);
});

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected');
});

// Verify database connection
export const testConnection = async (): Promise<boolean> => {
  try {
    await connectDatabase();

    const db = mongoose.connection.db;

    if (!db) {
      return false;
    }

    await db.admin().ping();

    console.log('MongoDB connection verified');

    return true;
  } catch (error) {
    console.error('MongoDB test failed:', error);
    return false;
  }
};

// Close MongoDB connection
export const closeDatabase = async (): Promise<void> => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log('MongoDB connection closed');
    }
  } catch (error) {
    console.error('Error closing MongoDB:', error);
    throw error;
  }
};
