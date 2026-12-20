
'use client';

import { useEffect, useMemo, useState } from 'react';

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

const STOCKS = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', price: 1349 },
  { symbol: 'TCS', name: 'Tata Consultancy', price: 3450 },
  { symbol: 'INFY', name: 'Infosys', price: 1850 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', price: 1680.20 },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', price: 1248.40 },
  { symbol: 'SBIN', name: 'State Bank of India', price: 820 },
  { symbol: 'ITC', name: 'ITC Limited', price: 410 },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', price: 1850 },
];

const VALID_STOCKS = STOCKS.map((stock) => stock.symbol);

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
  const [confirming, setConfirming] = useState(false);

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

  const selectedStock = STOCKS.find(
    (stock) => stock.symbol === symbol
  );

  function selectStock(nextSymbol: string) {
    setSymbol(nextSymbol);

    const stock = STOCKS.find(
      (item) => item.symbol === nextSymbol
    );

    if (stock) setPrice(String(stock.price));

    setMessage('');
    setConfirming(false);
  }

  function validateOrder() {
    if (!Number.isSafeInteger(qty) || qty <= 0) {
      setMessage('Quantity कम से कम 1 और पूरी संख्या होनी चाहिए।');
      return false;
    }

    if (
      !Number.isFinite(stockPrice) ||
      stockPrice <= 0 ||
      !Number.isSafeInteger(Math.round(stockPrice * 100))
    ) {
      setMessage('कृपया सही Price भरें।');
      return false;
    }

    if (
      !Number.isFinite(total) ||
      total <= 0 ||
      !Number.isSafeInteger(Math.round(total * 100))
    ) {
      setMessage('Order Value सही नहीं है।');
      return false;
    }

    if (side === 'BUY' && total > portfolio.balance) {
      setMessage('आपका Demo Balance पर्याप्त नहीं है।');
      return false;
    }

    if (side === 'SELL' && qty > availableQuantity) {
      setMessage(
        `आपके पास केवल ${availableQuantity} ${symbol} शेयर हैं।`
      );
      return false;
    }

    return true;
  }

  function reviewOrder() {
    setMessage('');

    if (!loaded) return;

    if (!VALID_STOCKS.includes(symbol)) {
      setMessage('कृपया सही Indian Stock चुनें।');
      return;
    }

    if (!validateOrder()) return;

    setConfirming(true);
  }

  function confirmOrder() {
    if (!validateOrder()) {
      setConfirming(false);
      return;
    }

    const newTrade: Trade = {
      id: Date.now(),
      symbol,
      side,
      quantity: qty,
      price: stockPrice,
      total: Math.round(total * 100) / 100,
      time: new Date().toLocaleString('en-IN'),
    };

    setTrades((previous) => [newTrade, ...previous]);
    setMessage(`${side} Demo Order सफलतापूर्वक सेव हुआ!`);
    setConfirming(false);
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
          Indian Stock
        </label>

        <select
          value={symbol}
          onChange={(e) => selectStock(e.target.value)}
          className="w-full rounded-lg border p-3 text-slate-900"
        >
          {STOCKS.map((stock) => (
            <option key={stock.symbol} value={stock.symbol}>
              {stock.name} ({stock.symbol})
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
            setConfirming(false);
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
            setConfirming(false);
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
            onChange={(e) => {
              setQuantity(e.target.value);
              setConfirming(false);
              setMessage('');
            }}
            className="w-full rounded-lg border p-3 text-slate-900"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Demo Price (₹)
          </label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(e) => {
              setPrice(e.target.value);
              setConfirming(false);
              setMessage('');
            }}
            className="w-full rounded-lg border p-3 text-slate-900"
          />
        </div>
      </div>

      {selectedStock && (
        <p className="text-xs text-slate-500">
          Sample reference price for {selectedStock.symbol}.
          You can edit the Demo Price above.
        </p>
      )}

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

      {/* Order Review */}
      {!confirming ? (
        <button
          type="button"
          onClick={reviewOrder}
          disabled={!loaded}
          className={`w-full rounded-lg p-3 font-bold text-white disabled:opacity-50 ${
            side === 'BUY' ? 'bg-green-600' : 'bg-red-600'
          }`}
        >
          {loaded ? `Review Demo ${side} Order` : 'Loading...'}
        </button>
      ) : (
        <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <h3 className="font-bold text-slate-900">
            Confirm Demo Order
          </h3>

          <div className="space-y-1 text-sm text-slate-700">
            <p>Stock: {symbol}</p>
            <p>Order: {side}</p>
            <p>Quantity: {qty}</p>
            <p>Price: ₹{formatINR(stockPrice)}</p>
            <p className="font-bold">
              Total: ₹{formatINR(total)}
            </p>
          </div>

          <p className="text-xs text-slate-500">
            यह केवल Demo Order है। कोई वास्तविक लेन-देन नहीं होगा।
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-lg bg-slate-300 p-3 font-bold text-slate-800"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={confirmOrder}
              className={`rounded-lg p-3 font-bold text-white ${
                side === 'BUY' ? 'bg-green-600' : 'bg-red-600'
              }`}
            >
              Confirm {side}
            </button>
          </div>
        </div>
      )}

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
        Demo only. Prices are sample values, not live quotes.
        Balance and Trade History are stored locally on this device.
        No real orders, payments or exchange transactions are made.
      </p>
    </div>
  );
}
