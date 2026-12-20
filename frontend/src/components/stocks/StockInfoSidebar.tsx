
'use client';

import type { HistoryPoint } from '@/hooks/useMLApi';

interface PredictionData {
  current_price?: number;
  predicted_price?: number;
  recommendation?: string;
  confidence?: number;
}

interface StockInfoSidebarProps {
  symbol: string;
  prediction?: PredictionData | null;
  history: HistoryPoint[];
  loading?: boolean;
}

const COMPANY_INFO: Record<string, {
  name: string;
  sector: string;
  industry: string;
  exchange: string;
  currency: string;
}> = {
  RELIANCE: {
    name: 'Reliance Industries',
    sector: 'Energy',
    industry: 'Oil, Retail & Telecom',
    exchange: 'NSE',
    currency: 'INR',
  },
  TCS: {
    name: 'Tata Consultancy Services',
    sector: 'Technology',
    industry: 'IT Services',
    exchange: 'NSE',
    currency: 'INR',
  },
  INFY: {
    name: 'Infosys',
    sector: 'Technology',
    industry: 'IT Services',
    exchange: 'NSE',
    currency: 'INR',
  },
  HDFCBANK: {
    name: 'HDFC Bank',
    sector: 'Banking',
    industry: 'Private Banking',
    exchange: 'NSE',
    currency: 'INR',
  },
  ICICIBANK: {
    name: 'ICICI Bank',
    sector: 'Banking',
    industry: 'Private Banking',
    exchange: 'NSE',
    currency: 'INR',
  },
  SBIN: {
    name: 'State Bank of India',
    sector: 'Banking',
    industry: 'Public Banking',
    exchange: 'NSE',
    currency: 'INR',
  },
  BHARTIARTL: {
    name: 'Bharti Airtel',
    sector: 'Telecom',
    industry: 'Telecommunications',
    exchange: 'NSE',
    currency: 'INR',
  },
  ITC: {
    name: 'ITC Limited',
    sector: 'Consumer Goods',
    industry: 'FMCG',
    exchange: 'NSE',
    currency: 'INR',
  },
};

const DEMO_PRICES: Record<string, number> = {
  RELIANCE: 1349,
  TCS: 3450,
  INFY: 1850,
  HDFCBANK: 1680.20,
  ICICIBANK: 1248.40,
  SBIN: 850,
  BHARTIARTL: 1850,
  ITC: 430,
};

export default function StockInfoSidebar({
  symbol,
  prediction,
  history,
  loading = false,
}: StockInfoSidebarProps) {
  const info = COMPANY_INFO[symbol] || {
    name: symbol,
    sector: 'Indian Market',
    industry: 'Equity',
    exchange: 'NSE',
    currency: 'INR',
  };

  const lastHistory = history[history.length - 1];

  const currentPrice =
    prediction?.current_price ||
    lastHistory?.close ||
    DEMO_PRICES[symbol] ||
    0;

  const previousPrice =
    history.length > 1
      ? history[history.length - 2].close
      : currentPrice;

  const change = currentPrice - previousPrice;

  const changePercent =
    previousPrice > 0
      ? (change / previousPrice) * 100
      : 0;

  const high = lastHistory?.high || currentPrice;
  const low = lastHistory?.low || currentPrice;

  const volume = lastHistory?.volume || 0;

  const predictedPrice =
    prediction?.predicted_price || currentPrice * 1.02;

  const formatPrice = (value: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);

  return (
    <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4 space-y-4">
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            {symbol}
          </h2>

          <span className="text-xs text-gray-400">
            {info.exchange}
          </span>
        </div>

        <p className="text-xs text-gray-500 mt-1">
          {info.name}
        </p>

        <p className="text-xs text-gray-500">
          {info.sector} · {info.industry}
        </p>
      </div>

      <div className="border-t border-gray-700/50 pt-3">
        <p className="text-xs text-gray-400">
          Current Price
        </p>

        <p className="text-2xl font-bold text-white mt-1">
          {formatPrice(currentPrice)}
        </p>

        <p className={`text-sm mt-1 ${
          change >= 0 ? 'text-green-400' : 'text-red-400'
        }`}>
          {change >= 0 ? '+' : ''}
          {formatPrice(change)} ({changePercent.toFixed(2)}%)
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-700/30 rounded-lg p-3">
          <p className="text-xs text-gray-400">
            Day High
          </p>
          <p className="text-sm font-semibold text-white mt-1">
            {formatPrice(high)}
          </p>
        </div>

        <div className="bg-gray-700/30 rounded-lg p-3">
          <p className="text-xs text-gray-400">
            Day Low
          </p>
          <p className="text-sm font-semibold text-white mt-1">
            {formatPrice(low)}
          </p>
        </div>

        <div className="bg-gray-700/30 rounded-lg p-3">
          <p className="text-xs text-gray-400">
            Volume
          </p>
          <p className="text-sm font-semibold text-white mt-1">
            {volume.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-gray-700/30 rounded-lg p-3">
          <p className="text-xs text-gray-400">
            Exchange
          </p>
          <p className="text-sm font-semibold text-white mt-1">
            {info.exchange}
          </p>
        </div>
      </div>

      <div className="border-t border-gray-700/50 pt-3">
        <p className="text-xs text-gray-400">
          AI Target Price
        </p>

        <p className="text-lg font-bold text-yellow-400 mt-1">
          {formatPrice(predictedPrice)}
        </p>

        <p className="text-xs text-gray-500 mt-1">
          Recommendation:{' '}
          <span className="text-white">
            {prediction?.recommendation || 'HOLD'}
          </span>
        </p>
      </div>

      {loading && (
        <p className="text-xs text-blue-400">
          Checking market data connection...
        </p>
      )}

      <p className="text-[11px] text-gray-500 border-t border-gray-700/50 pt-3">
        Demo prices are sample values for testing only.
        They are not live NSE prices or investment advice.
      </p>
    </div>
  );
}
