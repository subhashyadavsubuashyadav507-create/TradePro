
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

const STOCKS: Record<string, { name: string; price: number }> = {
  RELIANCE: { name: 'Reliance Industries', price: 1349 },
  TCS: { name: 'Tata Consultancy', price: 3450 },
  INFY: { name: 'Infosys', price: 1850 },
  HDFCBANK: { name: 'HDFC Bank', price: 1680.2 },
  ICICIBANK: { name: 'ICICI Bank', price: 1248.4 },
  SBIN: { name: 'State Bank of India', price: 0 },
  ITC: { name: 'ITC', price: 0 },
  BHARTIARTL: { name: 'Bharti Airtel', price: 0 },
};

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
    typeof trade.symbol === 'string' &&
    Object.prototype.hasOwnProperty.call(STOCKS, trade.symbol) &&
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

export default function PortfolioPage() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setTrades(parsed.filter(isValidTrade));
        }
      }
    } catch {
      setTrades([]);
    } finally {
      setLoaded(true);
    }
  }, []);

  const portfolio = useMemo(() => {
    const holdings: Record<string, {
      quantity: number;
      invested: number;
      average: number;
      lastPrice: number;
    }> = {};

    let balance = STARTING_BALANCE;

    [...trades].reverse().forEach((trade) => {
      const current = holdings[trade.symbol] || {
        quantity: 0,
        invested: 0,
        average: 0,
        lastPrice: trade.price,
      };

      if (trade.side === 'BUY') {
        current.quantity += trade.quantity;
        current.invested += trade.total;
        current.average = current.invested / current.quantity;
        balance -= trade.total;
      } else if (trade.quantity <= current.quantity) {
        current.quantity -= trade.quantity;
        current.invested = current.average * current.quantity;
        balance += trade.total;

        if (current.quantity === 0) {
          current.invested = 0;
          current.average = 0;
        }
      }

      current.lastPrice = trade.price;
      holdings[trade.symbol] = current;
    });

    let invested = 0;
    let marketValue = 0;

    const rows = Object.entries(holdings)
      .filter(([, item]) => item.quantity > 0)
      .map(([symbol, item]) => {
        const stock = STOCKS[symbol];

        const marketPrice =
          stock.price > 0 ? stock.price : item.lastPrice;

        const currentValue = item.quantity * marketPrice;
        const profit = currentValue - item.invested;

        invested += item.invested;
        marketValue += currentValue;

        return {
          symbol,
          name: stock.name,
          quantity: item.quantity,
          average: item.average,
          marketPrice,
          currentValue,
          invested: item.invested,
          profit,
        };
      });

    const totalValue = balance + marketValue;
    const totalProfit = totalValue - STARTING_BALANCE;
    const returnPercent =
      STARTING_BALANCE > 0
        ? (totalProfit / STARTING_BALANCE) * 100
        : 0;

    return {
      rows,
      balance,
      invested,
      marketValue,
      totalValue,
      totalProfit,
      returnPercent,
    };
  }, [trades]);

  if (!loaded) {
    return (
      <main className="p-6 text-white">
        Loading Portfolio...
      </main>
    );
  }

  const positive = portfolio.totalProfit >= 0;

  return (
    <main className="space-y-6 text-white">
      <section>
        <p className="text-sm text-slate-400">
          Your demo investments
        </p>
        <h1 className="text-2xl font-bold">
          My Portfolio
        </h1>
      </section>

      <section className="rounded-2xl border border-white/10 bg-gradient-to-r from-blue-900 to-[#10213F] p-6">
        <p className="text-sm text-slate-300">
          Total Portfolio Value
        </p>

        <h2 className="mt-2 text-3xl font-bold">
          ₹{formatINR(portfolio.totalValue)}
        </h2>

        <p className={`mt-3 text-sm ${
          positive ? 'text-emerald-400' : 'text-red-400'
        }`}>
          {positive ? '+' : ''}₹{formatINR(portfolio.totalProfit)}
          {' '}({positive ? '+' : ''}{portfolio.returnPercent.toFixed(2)}%)
        </p>

        <p className="mt-2 text-xs text-slate-400">
          Demo portfolio · Starting balance ₹25,000
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-[#10213F] p-4">
          <p className="text-sm text-slate-400">
            Invested Value
          </p>
          <p className="mt-2 text-xl font-bold">
            ₹{formatINR(portfolio.invested)}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#10213F] p-4">
          <p className="text-sm text-slate-400">
            Available Balance
          </p>
          <p className="mt-2 text-xl font-bold">
            ₹{formatINR(portfolio.balance)}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#10213F] p-4">
          <p className="text-sm text-slate-400">
            Holdings Value
          </p>
          <p className="mt-2 text-xl font-bold">
            ₹{formatINR(portfolio.marketValue)}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#10213F] p-4">
          <p className="text-sm text-slate-400">
            Total Return
          </p>
          <p className={`mt-2 text-xl font-bold ${
            positive ? 'text-emerald-400' : 'text-red-400'
          }`}>
            {positive ? '+' : ''}{portfolio.returnPercent.toFixed(2)}%
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#10213F] p-5">
        <h2 className="mb-5 text-lg font-bold">
          My Holdings
        </h2>

        {portfolio.rows.length === 0 ? (
          <p className="text-sm text-slate-400">
            अभी कोई Demo शेयर नहीं है। Quick Trade में BUY करके देखें।
          </p>
        ) : (
          <div className="space-y-5">
            {portfolio.rows.map((stock) => (
              <div
                key={stock.symbol}
                className="border-b border-white/10 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {stock.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {stock.symbol} · {stock.quantity} shares
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold">
                      ₹{formatINR(stock.currentValue)}
                    </p>
                    <p className={`text-sm ${
                      stock.profit >= 0
                        ? 'text-emerald-400'
                        : 'text-red-400'
                    }`}>
                      {stock.profit >= 0 ? '+' : ''}
                      ₹{formatINR(stock.profit)}
                    </p>
                  </div>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Average Buy: ₹{formatINR(stock.average)}
                  {' · '}
                  Demo Price: ₹{formatINR(stock.marketPrice)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#10213F] p-5">
        <h2 className="mb-3 text-lg font-bold">
          Recent Demo Trades
        </h2>

        {trades.length === 0 ? (
          <p className="text-sm text-slate-400">
            अभी कोई Demo Trade नहीं है।
          </p>
        ) : (
          <div className="space-y-3">
            {trades.slice(0, 5).map((trade) => (
              <div
                key={trade.id}
                className="flex justify-between gap-3 border-b border-white/10 pb-3 last:border-0"
              >
                <div>
                  <p className="font-semibold">
                    {trade.symbol} · {trade.side}
                  </p>
                  <p className="text-xs text-slate-400">
                    {trade.quantity} shares · {trade.time}
                  </p>
                </div>

                <p className="font-semibold">
                  ₹{formatINR(trade.total)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="rounded-xl bg-blue-500/10 p-4 text-xs text-blue-200">
        Demo only: Prices are illustrative sample values, not live
        market quotes. Other symbols use their latest demo trade
        price as a reference. No real investments, orders or payments.
        Data is stored locally on this device.
      </p>
    </main>
  );
}
