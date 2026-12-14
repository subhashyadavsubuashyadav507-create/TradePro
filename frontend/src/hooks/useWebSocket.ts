
'use client';

import { useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';

export interface MarketData {
  symbol: string;
  price: number;
  change24h?: number;
  volume?: number;
  timestamp?: number;
}

export function useWebSocket() {
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

    if (!apiUrl) {
      setConnectionError('Backend URL is not configured.');
      return;
    }

    let socket: Socket | null = null;

    socket = io(apiUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 10000,
    });

    socket.on('connect', () => {
      setIsConnected(true);
      setConnectionError(null);
      console.log('India Trade Pro: WebSocket connected');
    });

    socket.on('market-data', (data: MarketData) => {
      if (
        data &&
        typeof data.symbol === 'string' &&
        typeof data.price === 'number' &&
        Number.isFinite(data.price)
      ) {
        setMarketData(data);
      }
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('connect_error', (error: Error) => {
      setIsConnected(false);
      setConnectionError(error.message);
      console.error('WebSocket connection error:', error.message);
    });

    return () => {
      socket?.removeAllListeners();
      socket?.disconnect();
      socket = null;
    };
  }, []);

  return {
    marketData,
    isConnected,
    connectionError,
  };
}
