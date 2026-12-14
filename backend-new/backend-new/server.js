
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors({
  origin: [
    'https://india-trade-pro-app.vercel.app',
    'https://tradepros.vercel.app'
  ]
}));

app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'India Trade Pro Backend is running!'
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    app: 'India Trade Pro'
  });
});

const PORT = process.env.PORT || 10000;

async function startServer() {
  try {
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('MongoDB connected successfully');
    } else {
      console.log('MongoDB URI missing. Running in demo mode.');
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`India Trade Pro running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server error:', error.message);
    process.exit(1);
  }
}

startServer();
