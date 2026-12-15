
'use client';

import React, { useEffect, useMemo, useState } from 'react';

type TradeSide = 'BUY' | 'SELL';

type Trade = {
  id: number;
  symbol: string;
  side: TradeSide;
  quantity: number;
  price: number;
  total: number;
  time: string;
};

const STORAGE_KEY = 'india-trade-pro-demo-trades';
const STARTING_BALANCE = 25000;

const VALID_STOCKS = [
  'RELIANCE',
  'TCS',
  'INFY',
  'HDFCBANK',
  'ICICIBANK',
  'SBIN',
  'ITC',
  'BHARTIARTL',
];

function formatINR(value: number) {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function isValidTrade(value: unknown): value is Trade {
  if (!value || typeof value !== 'object') return false;

  const trade = value as Trade;

  return (
    Number.isSafeInteger(trade.id) &&
    VALID_STOCKS.includes(trade.symbol) &&
    (trade.side === 'BUY' || trade.side === 'SELL') &&
    Number.isSafeInteger(trade.quantity) &&
    trade.quantity > 0 &&
    Number.isFinite(trade.price) &&
    trade.price > 0 &&
    Number.isFinite(trade.total) &&
    trade.total > 0 &&
    typeof trade.time === 'string'
  );
}

export default function QuickTrade() {
  const [symbol, setSymbol] = useState('RELIANCE');
  const [side, setSide] = useState<TradeSide>('BUY');
  const [quantity, setQuantity] = useState('1');
  const [price, setPrice] = useState('1349');
  const [trades, setTrades] = useState<Trade[]>([]);
  const [message, setMessage] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedTrades = localStorage.getItem(STORAGE_KEY);

      if (savedTrades) {
        const parsed: unknown = JSON.parse(savedTrades);

        if (Array.isArray(parsed)) {
          setTrades(parsed.filter(isValidTrade));
        }
      }
    } catch {
      setMessage('Demo Trade History लोड नहीं हो सकी।');
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trades));
    } catch {
      setMessage('Trade History डिवाइस पर सेव नहीं हो सकी।');
    }
  }, [trades, loaded]);

  const portfolio = useMemo(() => {
    const holdings: Record<string, number> = {};

    let balance = STARTING_BALANCE;

    // Trades are stored newest first, so process oldest first.
    [...trades].reverse().forEach((trade) => {
      if (trade.side === 'BUY') {
        holdings[trade.symbol] =
          (holdings[trade.symbol] || 0) + trade.quantity;

        balance -= trade.total;
      } else {
        holdings[trade.symbol] =
          Math.max(0, (holdings[trade.symbol] || 0) - trade.quantity);

        balance += trade.total;
      }
    });

    return { holdings, balance };
  }, [trades]);

  const qty = Number(quantity);
  const stockPrice = Number(price);
  const total = qty * stockPrice;

  const availableQuantity = portfolio.holdings[symbol] || 0;

  function saveTrade() {
    setMessage('');

    if (!VALID_STOCKS.includes(symbol)) {
      setMessage('कृपया सही Indian Stock चुनें।');
      return;
    }

    if (
      !Number.isSafeInteger(qty) ||
      qty <= 0 ||
      !Number.isFinite(stockPrice) ||
      stockPrice <= 0 ||
      !Number.isFinite(total) ||
      !Number.isSafeInteger(total * 100)
    ) {
      setMessage('सही Quantity और Price भरें।');
      return;
    }

    if (side === 'BUY' && total > portfolio.balance) {
      setMessage('आपका Demo Balance पर्याप्त नहीं है।');
      return;
    }

    if (side === 'SELL' && qty > availableQuantity) {
      setMessage(
        `आपके पास केवल ${availableQuantity} ${symbol} शेयर हैं।`
      );
      return;
    }

    const newTrade: Trade = {
      id: Date.now(),
      symbol,
      side,
      quantity: qty,
      price: stockPrice,
      total,
      time: new Date().toLocaleString('en-IN'),
    };

    setTrades((previous) => [newTrade, ...previous]);

    setMessage(
      `${side} Demo Order सफलतापूर्वक सेव हुआ!`
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl space-y-5 rounded-2xl bg-white p-5 shadow">

      <div>
        <h2 className="text-xl font-bold text-slate-900">
          India Trade Pro
        </h2>
        <p className="text-sm text-slate-500">
          Quick Trade · Demo Mode
        </p>
      </div>

      {/* Demo Balance */}
      <div className="rounded-xl bg-slate-900 p-4 text-white">
        <p className="text-sm text-slate-300">
          Available Demo Balance
        </p>
        <p className="mt-1 text-2xl font-bold">
          ₹{formatINR(portfolio.balance)}
        </p>
        <p className="mt-2 text-xs text-slate-400">
          Starting Balance: ₹25,000
        </p>
      </div>

      {/* Stock Selection */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Indian Stock Symbol
        </label>

        <select
          value={symbol}
          onChange={(e) => {
            setSymbol(e.target.value);
            setMessage('');
          }}
          className="w-full rounded-lg border p-3 text-slate-900"
        >
          {VALID_STOCKS.map((stock) => (
            <option key={stock} value={stock}>
              {stock}
            </option>
          ))}
        </select>

        <p className="mt-2 text-xs text-slate-500">
          Available Shares: {availableQuantity}
        </p>
      </div>

      {/* BUY / SELL */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setSide('BUY');
            setMessage('');
          }}
          className={`rounded-lg p-3 font-bold text-white ${
            side === 'BUY' ? 'bg-green-600' : 'bg-slate-400'
          }`}
        >
          BUY
        </button>

        <button
          type="button"
          onClick={() => {
            setSide('SELL');
            setMessage('');
          }}
          className={`rounded-lg p-3 font-bold text-white ${
            side === 'SELL' ? 'bg-red-600' : 'bg-slate-400'
          }`}
        >
          SELL
        </button>
      </div>

      {/* Quantity and Price */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Quantity
          </label>
          <input
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full rounded-lg border p-3 text-slate-900"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Price (₹)
          </label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-lg border p-3 text-slate-900"
          />
        </div>
      </div>

      {/* Order Value */}
      <div className="rounded-xl bg-slate-50 p-4">
        <p className="text-sm text-slate-500">
          Total Demo Order Value
        </p>
        <p className="text-2xl font-bold text-slate-900">
          ₹{Number.isFinite(total) && total > 0
            ? formatINR(total)
            : '0.00'}
        </p>
      </div>

      {/* Order Button */}
      <button
        type="button"
        onClick={saveTrade}
        disabled={!loaded}
        className={`w-full rounded-lg p-3 font-bold text-white disabled:opacity-50 ${
          side === 'BUY' ? 'bg-green-600' : 'bg-red-600'
        }`}
      >
        {loaded ? `Confirm Demo ${side}` : 'Loading...'}
      </button>

      {message && (
        <p
          role="status"
          className="rounded-lg bg-slate-100 p-3 text-center text-sm text-slate-700"
        >
          {message}
        </p>
      )}

      {/* Portfolio Holdings */}
      <div>
        <h3 className="mb-3 font-bold text-slate-900">
          My Demo Holdings
        </h3>

        {Object.entries(portfolio.holdings).filter(
          ([, amount]) => amount > 0
        ).length === 0 ? (
          <p className="text-sm text-slate-500">
            अभी कोई शेयर नहीं है।
          </p>
        ) : (
          <div className="space-y-2">
            {Object.entries(portfolio.holdings)
              .filter(([, amount]) => amount > 0)
              .map(([stock, amount]) => (
                <div
                  key={stock}
                  className="flex justify-between rounded-lg border p-3"
                >
                  <span className="font-semibold text-slate-900">
                    {stock}
                  </span>
                  <span className="text-slate-700">
                    {amount} Shares
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Trade History */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-bold text-slate-900">
            Trade History
          </h3>
          <span className="text-xs text-slate-500">
            {trades.length} Demo Trades
          </span>
        </div>

        {trades.length === 0 ? (
          <p className="text-sm text-slate-500">
            अभी कोई Demo Trade नहीं है।
          </p>
        ) : (
          <div className="space-y-3">
            {trades.map((trade) => (
              <div
                key={trade.id}
                className="rounded-lg border p-3"
              >
                <div className="flex justify-between gap-2">
                  <strong className="text-slate-900">
                    {trade.symbol}
                  </strong>

                  <span
                    className={
                      trade.side === 'BUY'
                        ? 'font-bold text-green-600'
                        : 'font-bold text-red-600'
                    }
                  >
                    {trade.side}
                  </span>
                </div>

                <p className="text-sm text-slate-600">
                  Quantity: {trade.quantity} · Price: ₹
                  {formatINR(trade.price)}
                </p>

                <p className="font-semibold text-slate-900">
                  Total: ₹{formatINR(trade.total)}
                </p>

                <p className="text-xs text-slate-400">
                  {trade.time}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400">
        Demo only. Balance and Trade History are stored locally
        on this device. No real orders, payments or exchange
        transactions. This is not a real brokerage account.
      </p>
    </div>
  );
}
