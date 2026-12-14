
'use client';

import React, { useEffect, useState } from 'react';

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
        const parsed = JSON.parse(savedTrades);

        if (Array.isArray(parsed)) {
          setTrades(parsed);
        }
      }
    } catch {
      setMessage('पुरानी Demo Trade History लोड नहीं हो सकी।');
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trades));
    } catch {
      setMessage('Trade History इस डिवाइस पर सेव नहीं हो सकी।');
    }
  }, [trades, loaded]);

  const qty = Number(quantity);
  const stockPrice = Number(price);
  const total = qty * stockPrice;

  function saveTrade() {
    const cleanSymbol = symbol.trim().toUpperCase();

    if (!VALID_STOCKS.includes(cleanSymbol)) {
      setMessage('कृपया सूची में से सही Indian Stock Symbol चुनें।');
      return;
    }

    if (
      !Number.isFinite(qty) ||
      qty <= 0 ||
      !Number.isFinite(stockPrice) ||
      stockPrice <= 0 ||
      !Number.isFinite(total)
    ) {
      setMessage('सही Quantity और Price भरें।');
      return;
    }

    const newTrade: Trade = {
      id: Date.now(),
      symbol: cleanSymbol,
      side,
      quantity: qty,
      price: stockPrice,
      total,
      time: new Date().toLocaleString('en-IN'),
    };

    setTrades((previous) => [newTrade, ...previous]);
    setMessage('Demo Trade सफलतापूर्वक सेव हुआ!');
  }

  return (
    <div className="mx-auto w-full max-w-xl space-y-5 rounded-2xl bg-white p-5 shadow">

      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Quick Trade
        </h2>
        <p className="text-sm text-slate-500">
          India Trade Pro · Demo Mode
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Indian Stock Symbol
        </label>

        <select
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className="w-full rounded-lg border p-3 text-slate-900"
        >
          {VALID_STOCKS.map((stock) => (
            <option key={stock} value={stock}>
              {stock}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setSide('BUY')}
          className={`rounded-lg p-3 font-bold text-white ${
            side === 'BUY' ? 'bg-green-600' : 'bg-slate-400'
          }`}
        >
          BUY
        </button>

        <button
          type="button"
          onClick={() => setSide('SELL')}
          className={`rounded-lg p-3 font-bold text-white ${
            side === 'SELL' ? 'bg-red-600' : 'bg-slate-400'
          }`}
        >
          SELL
        </button>
      </div>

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

      <div className="rounded-xl bg-slate-50 p-4">
        <p className="text-sm text-slate-500">
          Total Demo Value
        </p>
        <p className="text-2xl font-bold text-slate-900">
          ₹{Number.isFinite(total) && total > 0
            ? total.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })
            : '0.00'}
        </p>
      </div>

      <button
        type="button"
        onClick={saveTrade}
        className="w-full rounded-lg bg-[#159B65] p-3 font-bold text-white"
      >
        Save Demo Trade
      </button>

      {message && (
        <p className="text-center text-sm text-slate-700" role="status">
          {message}
        </p>
      )}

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

                  <span className={
                    trade.side === 'BUY'
                      ? 'font-bold text-green-600'
                      : 'font-bold text-red-600'
                  }>
                    {trade.side}
                  </span>
                </div>

                <p className="text-sm text-slate-600">
                  Quantity: {trade.quantity} · Price: ₹
                  {trade.price.toLocaleString('en-IN')}
                </p>

                <p className="font-semibold text-slate-900">
                  Total: ₹{trade.total.toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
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
        Demo only. Trade History is stored locally on this device.
        No real orders, payments or stock exchange transactions.
      </p>
    </div>
  );
}
