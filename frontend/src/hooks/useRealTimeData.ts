
'use client';

import { useEffect, useState } from 'react';
import { useWebSocket, type MarketData } from './useWebSocket';

export interface PriceData {
  symbol: string;
  price: number;
  change24h: number;
  volume: number;
  timestamp: number;
  source?: 'DEMO' | 'LIVE';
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
    stocks.map((stock) => [
      stock.symbol,
      { ...stock, timestamp, source: 'DEMO' as const },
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

  const { marketData, isConnected, connectionError } = useWebSocket();

  useEffect(() => {
    if (!marketData) return;

    const liveData: MarketData = marketData;
    const symbol = liveData.symbol.trim().toUpperCase();

    if (!symbol || !Number.isFinite(liveData.price) || liveData.price <= 0) {
      return;
    }

    setPrices((previous) => ({
      ...previous,
      [symbol]: {
        symbol,
        price: liveData.price,
        change24h: liveData.change24h ?? previous[symbol]?.change24h ?? 0,
        volume: liveData.volume ?? previous[symbol]?.volume ?? 0,
        timestamp: liveData.timestamp ?? Date.now(),
        source: 'LIVE',
      },
    }));
  }, [marketData]);

  return {
    prices,
    orderBooks,
    recentTrades,
    lastTrade,
    isConnected,
    connectionError,
  };
};
