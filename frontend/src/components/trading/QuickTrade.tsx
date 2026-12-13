
'use client';

import React, { useState } from 'react';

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

export default function QuickTrade() {
  const [symbol, setSymbol] = useState('RELIANCE');
  const [side, setSide] = useState<TradeSide>('BUY');
  const [quantity, setQuantity] = useState('1');
  const [price, setPrice] = useState('1350');
  const [trades, setTrades] = useState<Trade[]>([]);
  const [message, setMessage] = useState('');

  const total = Number(quantity) * Number(price);

  function saveTrade() {
    const qty = Number(quantity);
    const stockPrice = Number(price);

    if (!symbol.trim()) {
      setMessage('Stock Symbol भरें।');
      return;
    }

    if (!Number.isFinite(qty) || qty <= 0 ||
        !Number.isFinite(stockPrice) || stockPrice <= 0) {
      setMessage('सही Quantity और Price भरें।');
      return;
    }

    const newTrade: Trade = {
      id: Date.now(),
      symbol: symbol.trim().toUpperCase(),
      side,
      quantity: qty,
      price: stockPrice,
      total: qty * stockPrice,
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
        <label className="mb-2 block text-sm font-medium">
          Stock Symbol
        </label>
        <input
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className="w-full rounded-lg border p-3"
          placeholder="RELIANCE"
        />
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
          <label className="mb-2 block text-sm font-medium">
            Quantity
          </label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full rounded-lg border p-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Price (₹)
          </label>
          <input
            type="number"
            min="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-lg border p-3"
          />
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 p-4">
        <p className="text-sm text-slate-500">
          Total Demo Value
        </p>
        <p className="text-2xl font-bold text-slate-900">
          ₹{Number.isFinite(total)
            ? total.toLocaleString('en-IN')
            : '0'}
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
        <p className="text-center text-sm text-slate-700">
          {message}
        </p>
      )}

      <div>
        <h3 className="mb-3 font-bold text-slate-900">
          Trade History
        </h3>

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
                  <strong>{trade.symbol}</strong>

                  <span className={
                    trade.side === 'BUY'
                      ? 'font-bold text-green-600'
                      : 'font-bold text-red-600'
                  }>
                    {trade.side}
                  </span>
                </div>

                <p className="text-sm text-slate-600">
                  Quantity: {trade.quantity} · Price: ₹{trade.price}
                </p>

                <p className="font-semibold">
                  Total: ₹{trade.total.toLocaleString('en-IN')}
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
        Demo only. No real orders, payments or stock exchange transactions.
      </p>

    </div>
  );
}
