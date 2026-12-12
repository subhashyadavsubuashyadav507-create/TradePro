
'use client';

const holdings = [
  { name: 'Reliance Industries', symbol: 'RELIANCE', quantity: 5, avg: '₹1,300.00', price: '₹1,349.00', profit: '+₹245.00', up: true },
  { name: 'Tata Consultancy', symbol: 'TCS', quantity: 2, avg: '₹3,400.00', price: '₹3,450.00', profit: '+₹100.00', up: true },
  { name: 'Infosys', symbol: 'INFY', quantity: 4, avg: '₹1,900.00', price: '₹1,850.00', profit: '-₹200.00', up: false },
  { name: 'HDFC Bank', symbol: 'HDFCBANK', quantity: 3, avg: '₹1,650.00', price: '₹1,680.20', profit: '+₹90.60', up: true },
];

export default function PortfolioPage() {
  return (
    <main className="space-y-6 text-white">
      <section>
        <p className="text-sm text-slate-400">Your investments</p>
        <h1 className="text-2xl font-bold">My Portfolio</h1>
      </section>

      <section className="rounded-2xl border border-white/10 bg-gradient-to-r from-blue-900 to-[#10213F] p-6">
        <p className="text-sm text-slate-300">Total Portfolio Value</p>
        <h2 className="mt-2 text-3xl font-bold">₹25,000.00</h2>
        <p className="mt-3 text-sm text-emerald-400">+₹1,250.00 (+5.26%)</p>
        <p className="mt-2 text-xs text-slate-400">Illustrative demo balance</p>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-[#10213F] p-4">
          <p className="text-sm text-slate-400">Invested Value</p>
          <p className="mt-2 text-xl font-bold">₹23,750</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#10213F] p-4">
          <p className="text-sm text-slate-400">Total Returns</p>
          <p className="mt-2 text-xl font-bold text-emerald-400">+5.26%</p>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#10213F] p-5">
        <h2 className="mb-5 text-lg font-bold">My Holdings</h2>

        <div className="space-y-5">
          {holdings.map((stock) => (
            <div key={stock.symbol} className="border-b border-white/10 pb-4 last:border-0 last:pb-0">
              <div className="flex justify-between gap-3">
                <div>
                  <p className="font-semibold">{stock.name}</p>
                  <p className="text-xs text-slate-400">{stock.symbol} · {stock.quantity} shares</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{stock.price}</p>
                  <p className={`text-sm ${stock.up ? 'text-emerald-400' : 'text-red-400'}`}>
                    {stock.profit}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500">Average buy price: {stock.avg}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="rounded-xl bg-blue-500/10 p-4 text-xs text-blue-200">
        Demo only: All holdings, prices and returns are sample figures. No real investments or transactions exist.
      </p>
    </main>
  );
}
