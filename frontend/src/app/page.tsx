
'use client';

const indices = [
  { name: 'NIFTY 50', value: '24,850.35', change: '+0.62%', positive: true },
  { name: 'SENSEX', value: '81,450.20', change: '+0.48%', positive: true },
];

const stocks = [
  { name: 'Reliance Industries', symbol: 'RELIANCE', price: '₹1,245.60', change: '+1.25%', positive: true },
  { name: 'Tata Consultancy', symbol: 'TCS', price: '₹3,420.00', change: '+0.85%', positive: true },
  { name: 'Infosys', symbol: 'INFY', price: '₹1,520.40', change: '-0.32%', positive: false },
  { name: 'HDFC Bank', symbol: 'HDFCBANK', price: '₹1,680.20', change: '+0.56%', positive: true },
];

export default function Home() {
  return (
    <main className="space-y-6 text-slate-800">
      <section>
        <p className="text-sm text-slate-500">Good evening</p>
        <h1 className="text-2xl font-bold">Welcome to India Trade Pro</h1>
        <p className="mt-1 text-sm text-slate-500">
          Invest simply. Learn confidently.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {indices.map((item) => (
          <div key={item.name} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{item.name}</p>
            <p className="mt-2 text-2xl font-bold">{item.value}</p>
            <p className={`mt-1 text-sm font-semibold ${item.positive ? 'text-green-600' : 'text-red-600'}`}>
              {item.change}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">My Demo Portfolio</h2>
        <p className="mt-2 text-sm text-slate-500">Sample investment value</p>
        <p className="mt-1 text-3xl font-bold">₹25,000.00</p>
        <p className="mt-2 text-sm text-green-600">+₹1,250.00 (+5.26%)</p>
        <p className="mt-3 text-xs text-slate-400">Illustrative demo figures only</p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold">Popular Indian Stocks</h2>
        <div className="space-y-4">
          {stocks.map((stock) => (
            <div key={stock.symbol} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0">
              <div>
                <p className="font-semibold">{stock.name}</p>
                <p className="text-xs text-slate-500">{stock.symbol}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{stock.price}</p>
                <p className={`text-sm ${stock.positive ? 'text-green-600' : 'text-red-600'}`}>
                  {stock.change}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="rounded-xl bg-blue-50 p-3 text-xs text-blue-800">
        Demo only: Market values and portfolio figures are illustrative, not live prices or investment advice.
      </p>
    </main>
  );
}
