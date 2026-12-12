
'use client';

const stocks = [
  { name: 'Reliance Industries', symbol: 'RELIANCE', price: '₹1,349.00', change: '+1.25%', up: true },
  { name: 'Tata Consultancy', symbol: 'TCS', price: '₹3,450.00', change: '+0.85%', up: true },
  { name: 'Infosys', symbol: 'INFY', price: '₹1,850.00', change: '-0.45%', up: false },
  { name: 'HDFC Bank', symbol: 'HDFCBANK', price: '₹1,680.20', change: '+0.56%', up: true },
  { name: 'ICICI Bank', symbol: 'ICICIBANK', price: '₹1,248.40', change: '-0.42%', up: false },
];

export default function WatchlistPage() {
  return (
    <main className="space-y-6 text-white">
      <section>
        <h1 className="text-2xl font-bold">My Watchlist ⭐</h1>
        <p className="mt-1 text-sm text-slate-400">
          Track your favourite Indian stocks
        </p>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#10213F] p-5">
        <h2 className="mb-4 font-bold">Popular Indian Stocks</h2>

        <div className="space-y-4">
          {stocks.map((stock) => (
            <div
              key={stock.symbol}
              className="flex items-center justify-between gap-3 border-b border-white/10 pb-4 last:border-0"
            >
              <div>
                <p className="font-semibold">{stock.name}</p>
                <p className="text-xs text-slate-400">{stock.symbol}</p>
              </div>

              <div className="text-right">
                <p className="font-semibold">{stock.price}</p>
                <p className={`text-sm ${stock.up ? 'text-emerald-400' : 'text-red-400'}`}>
                  {stock.change}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="rounded-xl bg-blue-500/10 p-4 text-xs text-blue-200">
        Demo figures only. These are sample prices, not live market data.
      </p>
    </main>
  );
}
