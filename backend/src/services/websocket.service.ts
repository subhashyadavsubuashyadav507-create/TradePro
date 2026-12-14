
import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import WebSocket from 'ws';

const SUPPORTED_SYMBOLS = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT'];

const BINANCE_SYMBOLS: Record<string, string> = {
  BTCUSDT: 'BTC/USDT',
  ETHUSDT: 'ETH/USDT',
  SOLUSDT: 'SOL/USDT'
};

export class WebSocketService {
  private io: SocketIOServer;
  private binanceWs: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private shuttingDown = false;

  constructor(server: HTTPServer) {
    const allowedOrigins = [
      'https://india-trade-pro-app.vercel.app',
      ...(process.env.FRONTEND_URL
        ? [process.env.FRONTEND_URL]
        : [])
    ];

    this.io = new SocketIOServer(server, {
      cors: {
        origin: allowedOrigins,
        methods: ['GET', 'POST'],
        credentials: false
      },
      transports: ['websocket', 'polling']
    });

    console.log('India Trade Pro WebSocket initializing...');

    this.setupEventHandlers();
    this.connectToBinance();
  }

  private setupEventHandlers(): void {
    this.io.on('connection', (socket: Socket) => {
      console.log('Client connected:', socket.id);

      socket.on('subscribe', (data: unknown) => {
        if (
          !data ||
          typeof data !== 'object' ||
          !('symbol' in data)
        ) {
          socket.emit('market-error', {
            error: 'Invalid subscription request'
          });
          return;
        }

        const symbol = (data as { symbol: unknown }).symbol;

        if (
          typeof symbol !== 'string' ||
          !SUPPORTED_SYMBOLS.includes(symbol)
        ) {
          socket.emit('market-error', {
            error: 'Unsupported market symbol'
          });
          return;
        }

        socket.join(`market:${symbol}`);

        socket.emit('market-status', {
          symbol,
          status: this.isBinanceConnected()
            ? 'connected'
            : 'waiting',
          source: 'Binance'
        });

        console.log(
          `Client ${socket.id} subscribed to ${symbol}`
        );
      });

      socket.on('unsubscribe', (data: unknown) => {
        if (
          !data ||
          typeof data !== 'object' ||
          !('symbol' in data)
        ) {
          return;
        }

        const symbol = (data as { symbol: unknown }).symbol;

        if (
          typeof symbol === 'string' &&
          SUPPORTED_SYMBOLS.includes(symbol)
        ) {
          socket.leave(`market:${symbol}`);
        }
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });
  }

  private isBinanceConnected(): boolean {
    return this.binanceWs?.readyState === WebSocket.OPEN;
  }

  private connectToBinance(): void {
    if (this.shuttingDown) return;

    if (
      this.binanceWs &&
      (
        this.binanceWs.readyState === WebSocket.OPEN ||
        this.binanceWs.readyState === WebSocket.CONNECTING
      )
    ) {
      return;
    }

    try {
      const streams = [
        'btcusdt@ticker',
        'ethusdt@ticker',
        'solusdt@ticker',
        'btcusdt@depth20',
        'ethusdt@depth20',
        'solusdt@depth20'
      ].join('/');

      this.binanceWs = new WebSocket(
        `wss://stream.binance.com:9443/stream?streams=${streams}`
      );

      this.binanceWs.on('open', () => {
        console.log('Connected to Binance market data');

        this.io.emit('market-connection', {
          status: 'connected',
          source: 'Binance'
        });
      });

      this.binanceWs.on('message', (rawData: WebSocket.Data) => {
        try {
          const message = JSON.parse(rawData.toString());

          const stream = message.stream;
          const data = message.data;

          if (
            typeof stream !== 'string' ||
            !data
          ) {
            return;
          }

          const rawSymbol = stream.split('@')[0].toUpperCase();
          const symbol = BINANCE_SYMBOLS[rawSymbol];

          if (!symbol) return;

          if (stream.includes('@ticker')) {
            const priceData = {
              symbol,
              price: Number(data.c),
              change24h: Number(data.P),
              volume: Number(data.v),
              quoteAsset: 'USDT',
              source: 'Binance',
              timestamp: Date.now()
            };

            if (!Number.isFinite(priceData.price)) return;

            this.io.to(`market:${symbol}`).emit(
              'price-update',
              priceData
            );
          }

          if (stream.includes('@depth20')) {
            const bids = Array.isArray(data.b)
              ? data.b.map((item: string[]) => ({
                  price: Number(item[0]),
                  amount: Number(item[1])
                }))
              : [];

            const asks = Array.isArray(data.a)
              ? data.a.map((item: string[]) => ({
                  price: Number(item[0]),
                  amount: Number(item[1])
                }))
              : [];

            const orderBook = {
              symbol,
              bids,
              asks,
              source: 'Binance',
              timestamp: Date.now()
            };

            this.io.to(`market:${symbol}`).emit(
              'orderbook-update',
              orderBook
            );
          }
        } catch (error) {
          console.error('Binance message parsing error:', error);
        }
      });

      this.binanceWs.on('error', (error: Error) => {
        console.error('Binance WebSocket error:', error.message);
      });

      this.binanceWs.on('close', () => {
        console.warn('Binance connection closed');

        this.io.emit('market-connection', {
          status: 'disconnected',
          source: 'Binance'
        });

        this.binanceWs = null;
        this.scheduleReconnect();
      });

    } catch (error) {
      console.error('Binance connection failed:', error);
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.shuttingDown || this.reconnectTimer) return;

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connectToBinance();
    }, 5000);
  }

  public emitTradeConfirmation(tradeData: {
    userId?: string;
    symbol: string;
    price: number;
    quantity: number;
    side: string;
  }): void {
    // Broadcast only public recent-trade information.
    // Private user notifications require authenticated socket rooms.

    this.io.emit('recent-trade', {
      symbol: tradeData.symbol,
      price: tradeData.price,
      amount: tradeData.quantity,
      side: tradeData.side,
      timestamp: Date.now()
    });
  }

  public cleanup(): void {
    if (this.shuttingDown) return;

    this.shuttingDown = true;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.binanceWs) {
      this.binanceWs.removeAllListeners();
      this.binanceWs.close();
      this.binanceWs = null;
    }

    this.io.disconnectSockets(true);

    console.log('WebSocket service cleaned up');
  }
}
