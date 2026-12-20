
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const stocks = [
  { name: 'Reliance Industries', symbol: 'RELIANCE', price: '₹1,349.00', change: '+1.25%', up: true },
  { name: 'Tata Consultancy', symbol: 'TCS', price: '₹3,450.00', change: '+0.85%', up: true },
  { name: 'Infosys', symbol: 'INFY', price: '₹1,850.00', change: '-0.45%', up: false },
  { name: 'HDFC Bank', symbol: 'HDFCBANK', price: '₹1,680.20', change: '+0.56%', up: true },
  { name: 'ICICI Bank', symbol: 'ICICIBANK', price: '₹1,248.40', change: '-0.42%', up: false },
  { name: 'State Bank of India', symbol: 'SBIN', price: '₹820.00', change: '+0.65%', up: true },
  { name: 'ITC Limited', symbol: 'ITC', price: '₹410.00', change: '-0.30%', up: false },
  { name: 'Bharti Airtel', symbol: 'BHARTIARTL', price: '₹1,850.00', change: '+0.75%', up: true },
];

const defaultWatchlist = ['RELIANCE', 'TCS', 'INFY', 'HDFCBANK'];

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState(defaultWatchlist);
  const [search, setSearch] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('india-trade-pro-watchlist');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          parsed.every((item) => typeof item === 'string')
        ) {
          setWatchlist(parsed.filter((symbol) =>
            stocks.some((stock) => stock.symbol === symbol)
          ));
        }
      }
    } catch {
      // Keep the default watchlist if saved data is unavailable.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(
        'india-trade-pro-watchlist',
        JSON.stringify(watchlist)
      );
    }
  }, [watchlist, loaded]);

  const addStock = (symbol: string) => {
    setWatchlist((current) =>
      current.includes(symbol) ? current : [...current, symbol]
    );
  };

  const removeStock = (symbol: string) => {
    setWatchlist((current) =>
      current.filter((item) => item !== symbol)
    );
  };

  const filteredStocks = stocks.filter((stock) =>
    stock.name.toLowerCase().includes(search.toLowerCase()) ||
    stock.symbol.toLowerCase().includes(search.toLowerCase())
  );

  const myStocks = stocks.filter((stock) =>
    watchlist.includes(stock.symbol)
  );

  return (
    <main className="space-y-6 text-white">
      <section>
        <h1 className="text-2xl font-bold">My Watchlist ⭐</h1>
        <p className="mt-1 text-sm text-slate-400">
          Track your favourite Indian stocks
        </p>
        <p className="mt-3 text-sm text-emerald-400">
          {myStocks.length} stocks added
        </p>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#10213F] p-5">
        <h2 className="mb-3 font-bold">🔍 Search Stocks</h2>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company or symbol..."
          className="w-full rounded-xl border border-white/10 bg-[#172B4D] p-3 text-white outline-none placeholder:text-slate-400 focus:border-emerald-500"
        />

        {search.trim() !== '' && (
          <div className="mt-3 space-y-3">
            {filteredStocks.map((stock) => {
              const added = watchlist.includes(stock.symbol);

              return (
                <div
                  key={stock.symbol}
                  className="flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold">{stock.name}</p>
                    <p className="text-xs text-slate-400">{stock.symbol}</p>
                  </div>
                  <button
                    onClick={() =>
                      added
                        ? removeStock(stock.symbol)
                        : addStock(stock.symbol)
                    }
                    className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold"
                  >
                    {added ? 'Added ✓' : '+ Add'}
                  </button>
                </div>
              );
            })}

            {filteredStocks.length === 0 && (
              <p className="text-sm text-slate-400">
                No matching stock found.
              </p>
            )}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#10213F] p-5">
        <h2 className="mb-4 font-bold">My Favourite Stocks</h2>

        <div className="space-y-4">
          {myStocks.map((stock) => (
            <div
              key={stock.symbol}
              className="flex items-center justify-between gap-3 border-b border-white/10 pb-4 last:border-0"
            >
              <div className="min-w-0">
                <Link
                  href={`/stocks/${stock.symbol}`}
                  className="font-semibold hover:text-emerald-400"
                >
                  {stock.name}
                </Link>
                <p className="text-xs text-slate-400">{stock.symbol}</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="font-semibold">{stock.price}</p>
                  <p className={`text-sm ${stock.up ? 'text-emerald-400' : 'text-red-400'}`}>
                    {stock.change}
                  </p>
                </div>
                <button
                  onClick={() => removeStock(stock.symbol)}
                  aria-label={`Remove ${stock.symbol}`}
                  className="rounded-lg bg-red-500/10 px-3 py-2 text-red-400"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}

          {myStocks.length === 0 && (
            <p className="py-4 text-center text-sm text-slate-400">
              Your watchlist is empty. Search and add stocks above.
            </p>
          )}
        </div>
      </section>

      <p className="rounded-xl bg-blue-500/10 p-4 text-xs text-blue-200">
        Demo figures only. These are sample prices, not live market data.
        No real trades are placed from this page.
      </p>
    </main>
  );
}
