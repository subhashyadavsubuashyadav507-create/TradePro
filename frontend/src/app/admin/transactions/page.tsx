
const transactions = [
  {
    id: "TXN001",
    user: "Demo User 1",
    type: "Deposit",
    amount: "₹5,000",
    status: "Pending",
  },
  {
    id: "TXN002",
    user: "Demo User 2",
    type: "Withdrawal",
    amount: "₹2,000",
    status: "Pending",
  },
  {
    id: "TXN003",
    user: "Demo User 3",
    type: "Deposit",
    amount: "₹10,000",
    status: "Completed",
  },
];

export default function AdminTransactionsPage() {
  return (
    <main className="min-h-screen space-y-6 bg-[#F6F8FB] p-4 text-slate-900 sm:p-8">
      <header className="rounded-2xl bg-[#172B4D] p-6 text-white">
        <p className="text-sm text-blue-200">India Trade Pro</p>
        <h1 className="mt-2 text-2xl font-bold">
          Deposit & Withdrawal
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Transaction Management Dashboard
        </p>
        <span className="mt-4 inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs text-amber-300">
          DEMO DATA
        </span>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Deposits</p>
          <p className="mt-2 text-2xl font-bold">₹15,000</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Withdrawals</p>
          <p className="mt-2 text-2xl font-bold">₹2,000</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Pending Requests</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">2</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Completed</p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">1</p>
        </div>
      </section>

      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-4 text-lg font-bold">Transaction History</h2>

        <div className="space-y-4">
          {transactions.map((txn) => (
            <div
              key={txn.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex justify-between gap-3">
                <div>
                  <h3 className="font-bold">{txn.user}</h3>
                  <p className="mt-1 text-xs text-slate-500">{txn.id}</p>
                </div>
                <span className={`text-xs font-semibold ${
                  txn.status === "Completed"
                    ? "text-emerald-600"
                    : "text-amber-600"
                }`}>
                  {txn.status}
                </span>
              </div>

              <div className="mt-3 flex justify-between text-sm">
                <span>{txn.type}</span>
                <strong>{txn.amount}</strong>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="rounded-xl bg-amber-50 p-4 text-xs text-amber-800">
        Demo transactions only. No real deposits, withdrawals or
        bank transfers are performed.
      </p>
    </main>
  );
}
