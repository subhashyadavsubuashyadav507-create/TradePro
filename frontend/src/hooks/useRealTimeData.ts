
'use client';

import { useEffect, useState } from 'react';

export interface PriceData {
  symbol: string;
  price: number;
  change24h: number;
  volume: number;
  timestamp: number;
}

export interface OrderBookData {
  bids: Array<{ price: number; amount: number; total?: number }>;
  asks: Array<{ price: number; amount: number; total?: number }>;
  spread: number;
  timestamp: number;
}

export interface TradeData {
  id?: string;
  side: 'BUY' | 'SELL';
  symbol: string;
  price: number;
  amount: number;
  time: string;
  tradeHash?: string;
  verified?: boolean;
}

const createDemoPrices = (): Record<string, PriceData> => {
  const timestamp = Date.now();

  const stocks = [
    { symbol: 'NIFTY 50', price: 24850.35, change24h: 0.62, volume: 0 },
    { symbol: 'SENSEX', price: 81450.20, change24h: 0.48, volume: 0 },
    { symbol: 'RELIANCE', price: 1349.00, change24h: 1.25, volume: 125000 },
    { symbol: 'TCS', price: 3450.00, change24h: 0.85, volume: 85000 },
    { symbol: 'INFY', price: 1850.00, change24h: -0.45, volume: 95000 },
  ];

  return Object.fromEntries(
    stocks.map(stock => [
      stock.symbol,
      { ...stock, timestamp }
    ])
  );
};

export const useRealTimeData = () => {
  const [prices, setPrices] = useState<Record<string, PriceData>>(
    createDemoPrices
  );

  const [orderBooks] = useState<Record<string, OrderBookData>>({});
  const [recentTrades] = useState<TradeData[]>([]);
  const [lastTrade] = useState<TradeData | null>(null);

  useEffect(() => {
    setPrices(createDemoPrices());
  }, []);

  return {
    prices,
    orderBooks,
    recentTrades,
    lastTrade,
    isConnected: false,
  };
};
