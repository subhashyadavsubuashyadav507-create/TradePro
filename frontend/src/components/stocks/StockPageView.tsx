
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Star } from 'lucide-react';

import MarketTicker from './MarketTicker';
import StockSearch from './StockSearch';
import StockInfoSidebar from './StockInfoSidebar';
import CandlestickStockChart from './CandlestickStockChart';
import TopStocksSidebar from './TopStocksSidebar';
import CompanyProfile from './CompanyProfile';
import AIPredictions from './AIPredictions';
import NewsAndSentiment from './NewsAndSentiment';
import TechnicalIndicators from './TechnicalIndicators';
import AIMarketIntelligence from './AIMarketIntelligence';
import AIDisclaimer from './AIDisclaimer';
import AssetLogo from './AssetLogo';

import QuickTrade from '@/components/trading/QuickTrade';

import { getAsset, getDisplaySymbol } from '@/config/assetData';

import {
  usePrediction,
  useHistory,
  type HistoryPoint,
} from '@/hooks/useMLApi';

interface StockPageViewProps {
  initialSymbol: string;
}

const DEMO_PRICES: Record<string, number> = {
  RELIANCE: 1349,
  TCS: 3450,
  INFY: 1850,
  HDFCBANK: 1680.20,
  ICICIBANK: 1248.40,
  SBIN: 850,
  ITC: 430,
  BHARTIARTL: 1850,
};

function createDemoHistory(symbol: string): HistoryPoint[] {
  const basePrice = DEMO_PRICES[symbol] || 1000;

  return Array.from({ length: 60 }, (_, index) => {
    const change = Math.sin(index * 0.45) * basePrice * 0.012;
    const trend = index * basePrice * 0.0003;
    const close = basePrice - basePrice * 0.025 + change + trend;
    const open = close * (1 + Math.sin(index) * 0.004);

    return {
      date: new Date(
        Date.now() - (59 - index) * 86400000
      ).toISOString(),
      open: Number(open.toFixed(2)),
      high: Number(
        (Math.max(open, close) * 1.008).toFixed(2)
      ),
      low: Number(
        (Math.min(open, close) * 0.992).toFixed(2)
      ),
      close: Number(close.toFixed(2)),
      volume: 100000 + index * 2500,
    };
  });
}

export default function StockPageView({
  initialSymbol,
}: StockPageViewProps) {
  const router = useRouter();

  const [symbol, setSymbol] = useState(
    initialSymbol.toUpperCase()
  );

  const [historyOverride, setHistoryOverride] =
    useState<HistoryPoint[] | null>(null);

  const [followed, setFollowed] = useState(false);

  const info = getAsset(symbol);
  const displaySym = getDisplaySymbol(symbol);

  const {
    data: prediction = null,
    isLoading: predLoading,
    error: predError,
  } = usePrediction(symbol);

  const {
    data: historyData = [],
    isLoading: histLoading,
    error: histError,
  } = useHistory(symbol, '1y');

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('india-trade-pro-watchlist') || '[]'
      );

      setFollowed(
        Array.isArray(saved) && saved.includes(symbol)
      );
    } catch {
      setFollowed(false);
    }
  }, [symbol]);

  const loading = predLoading || histLoading;
  const backendError = Boolean(predError || histError);

  const demoHistory = createDemoHistory(symbol);

  const history =
    historyOverride ??
    (historyData.length > 0 ? historyData : demoHistory);

  const isDemoMode =
    backendError || historyData.length === 0;

  const currentPrice =
    prediction?.current_price ||
    history[history.length - 1]?.close ||
    DEMO_PRICES[symbol] ||
    0;

  const demoPrediction = {
    current_price: currentPrice,
    predicted_price: currentPrice * 1.02,
    recommendation: 'HOLD',
    confidence: 50,
    top_factors: [],
    technicals: null,
  };

  const activePrediction = prediction || demoPrediction;

  const handleSearch = (sym: string) => {
    const nextSymbol = sym.trim().toUpperCase();

    if (!nextSymbol || nextSymbol === symbol) return;

    setHistoryOverride(null);
    setSymbol(nextSymbol);

    router.replace(
      `/stocks/${encodeURIComponent(nextSymbol)}`
    );
  };

  const handlePeriodChange = (
    newHistory: HistoryPoint[]
  ) => {
    setHistoryOverride(newHistory);
  };

  const handleFollow = () => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('india-trade-pro-watchlist') || '[]'
      );

      const current = Array.isArray(saved)
        ? saved.filter((item) => typeof item === 'string')
        : [];

      const updated = current.includes(symbol)
        ? current.filter((item) => item !== symbol)
        : [...current, symbol];

      localStorage.setItem(
        'india-trade-pro-watchlist',
        JSON.stringify(updated)
      );

      setFollowed(updated.includes(symbol));
    } catch {
      console.error('Unable to update watchlist');
    }
  };

  return (
    <div className="min-h-screen bg-transparent -mx-4 sm:-mx-6 lg:-mx-8 -mt-10">
      <MarketTicker currentSymbol={symbol} />

      <div className="flex">
        <aside className="hidden xl:block w-52 shrink-0 border-r border-gray-700/30 p-3 space-y-4 overflow-y-auto max-h-[calc(100vh-80px)] sticky top-20">
          <TopStocksSidebar currentSymbol={symbol} />
        </aside>

        <main className="flex-1 min-w-0 p-4 space-y-4">
          <StockSearch
            currentSymbol={symbol}
            onSearch={handleSearch}
          />

          <AIDisclaimer />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AssetLogo symbol={symbol} size={40} />

              <div>
                <h1 className="text-xl font-bold text-white">
                  {info.name}{' '}
                  <span className="text-gray-400 font-normal">
                    ({displaySym})
                  </span>
                </h1>

                <p className="text-xs text-gray-500">
                  {info.sector}
                  {info.industry ? ` · ${info.industry}` : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleFollow}
              aria-pressed={followed}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                followed
                  ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
              }`}
            >
              <Star
                className={`w-4 h-4 ${
                  followed ? 'fill-yellow-400' : ''
                }`}
              />
              {followed ? 'Followed' : 'Follow'}
            </button>
          </div>

          {isDemoMode && (
            <div
              role="status"
              className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3"
            >
              <p className="text-blue-300 text-sm font-medium">
                Demo Mode – Sample market data
              </p>
              <p className="text-gray-400 text-xs mt-1">
                यह केवल परीक्षण के लिए नमूना डेटा है। यह Live Market Price नहीं है।
              </p>
            </div>
          )}

          <div className="flex gap-4">
            <div className="flex-1 min-w-0">
              <CandlestickStockChart
                symbol={symbol}
                history={history}
                prediction={activePrediction}
                onPeriodChange={handlePeriodChange}
              />
            </div>

            <div className="hidden lg:block w-72 shrink-0">
              <StockInfoSidebar
                symbol={symbol}
                prediction={activePrediction}
                history={history}
                loading={loading}
              />
            </div>
          </div>

          <div className="lg:hidden">
            <StockInfoSidebar
              symbol={symbol}
              prediction={activePrediction}
              history={history}
              loading={loading}
            />
          </div>

          {/* BUY / SELL DEMO SECTION */}
          <section className="rounded-2xl border border-gray-700 bg-gray-900 p-4 space-y-3">
            <h2 className="text-lg font-bold text-white">
              Buy / Sell {symbol}
            </h2>

            <p className="text-sm text-gray-400">
              Demo Trading Only · Sample Price: ₹
              {(DEMO_PRICES[symbol] || currentPrice).toLocaleString('en-IN')}
            </p>

            <QuickTrade />
          </section>

          {activePrediction?.top_factors &&
            activePrediction.top_factors.length > 0 && (
              <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3">
                  Top Contributing Factors
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {activePrediction.top_factors.map(
                    (factor: any, index: number) => (
                      <div
                        key={`${factor.feature}-${index}`}
                        className="bg-gray-700/30 rounded-lg p-3 text-center"
                      >
                        <p className="text-xs text-gray-400 truncate">
                          {factor.feature.replace(/_/g, ' ')}
                        </p>
                        <p className="text-sm font-semibold text-white mt-1">
                          {factor.importance}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <CompanyProfile symbol={symbol} />
            <AIPredictions symbol={symbol} />
            <NewsAndSentiment symbol={symbol} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TechnicalIndicators
              symbol={symbol}
              technicals={activePrediction?.technicals || null}
              recommendation={activePrediction?.recommendation || 'HOLD'}
            />

            <AIMarketIntelligence symbol={symbol} />
          </div>

          <p className="text-xs text-gray-500 text-center">
            {loading
              ? 'Checking market data connection...'
              : isDemoMode
                ? 'Demo data is being displayed. Live data provider is not connected.'
                : 'Market data status depends on the connected data provider.'}
          </p>
        </main>
      </div>
    </div>
  );
}
