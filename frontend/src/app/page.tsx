
import Link from 'next/link';

const marketData = [
  {
    name: 'NIFTY 50',
    value: '24,850.35',
    change: '+0.62%',
    positive: true,
  },
  {
    name: 'SENSEX',
    value: '81,450.20',
    change: '+0.48%',
    positive: true,
  },
];

const stocks = [
  { name: 'Reliance Industries', symbol: 'RELIANCE', price: '₹1,349.00', change: '+1.25%', positive: true },
  { name: 'Tata Consultancy', symbol: 'TCS', price: '₹3,450.00', change: '+0.85%', positive: true },
  { name: 'Infosys', symbol: 'INFY', price: '₹1,850.00', change: '-0.45%', positive: false },
  { name: 'HDFC Bank', symbol: 'HDFCBANK', price: '₹1,680.20', change: '+0.56%', positive: true },
];

export default function HomePage() {
  return (
    <main className="space-y-6 text-white">
      <section>
        <p className="text-sm text-slate-400">Welcome to</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
          India <span className="text-emerald-400">Trade Pro</span>
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Your Indian stock market dashboard
        </p>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Market Overview</h2>
          <Link href="/markets" className="text-sm text-emerald-400">
            View Markets →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {marketData.map((market) => (
            <div
              key={market.name}
              className="rounded-2xl border border-white/10 bg-[#10213F] p-5"
            >
              <p className="text-sm text-slate-400">{market.name}</p>
              <p className="mt-2 text-2xl font-bold">{market.value}</p>
              <p className={`mt-2 text-sm font-semibold ${
                market.positive ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {market.change}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#10213F] p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">My Portfolio</h2>
          <Link href="/portfolio" className="text-sm text-emerald-400">
            Details →
          </Link>
        </div>

        <p className="mt-4 text-sm text-slate-400">Demo Portfolio Value</p>
        <p className="mt-1 text-3xl font-extrabold">₹25,000.00</p>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-400">Invested Amount</p>
            <p className="mt-1 font-semibold">₹23,500.00</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Demo Returns</p>
            <p className="mt-1 font-semibold text-emerald-400">+₹1,500.00</p>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Popular Stocks</h2>
          <Link href="/watchlist" className="text-sm text-emerald-400">
            Watchlist →
          </Link>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-[#10213F] p-4">
          {stocks.map((stock) => (
            <Link
              key={stock.symbol}
              href={`/stocks/${stock.symbol}`}
              className="flex items-center justify-between gap-3 border-b border-white/10 pb-3 last:border-0 last:pb-0"
            >
              <div>
                <p className="font-semibold">{stock.name}</p>
                <p className="mt-1 text-xs text-slate-400">{stock.symbol}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{stock.price}</p>
                <p className={`mt-1 text-sm ${
                  stock.positive ? 'text-emerald-400' : 'text-red-400'
                }`}>
                  {stock.change}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <Link
          href="/markets"
          className="rounded-xl bg-blue-600 p-4 text-center font-semibold transition hover:bg-blue-500"
        >
          Explore Markets
        </Link>
        <Link
          href="/portfolio"
          className="rounded-xl bg-emerald-600 p-4 text-center font-semibold transition hover:bg-emerald-500"
        >
          My Portfolio
        </Link>
      </section>

      <p className="rounded-xl border border-blue-400/20 bg-blue-500/10 p-4 text-xs text-blue-200">
        Demo version: All market prices and portfolio figures shown here are sample data, not live prices or real investments.
      </p>
    </main>
  );
}
