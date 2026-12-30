
export default function AdminOverview() {
  const stats = [
    { title: "Total Users", value: "0", color: "blue" },
    { title: "Active Users", value: "0", color: "green" },
    { title: "Total Deposits", value: "₹0", color: "blue" },
    { title: "Withdrawals", value: "₹0", color: "red" },
    { title: "Buy Orders", value: "0", color: "green" },
    { title: "Sell Orders", value: "0", color: "red" },
    { title: "Brokerage Earnings", value: "₹0", color: "green" },
    { title: "Pending KYC", value: "0", color: "blue" },
  ];

  return (
    <main className="min-h-screen space-y-6 bg-[#F6F8FB] p-4 text-slate-900 sm:p-8">
      <header className="rounded-2xl bg-[#172B4D] p-6 text-white">
        <p className="text-sm text-blue-200">India Trade Pro</p>
        <h1 className="mt-2 text-2xl font-bold">
          Admin Dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Manage your trading platform
        </p>
        <span className="mt-4 inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs text-amber-300">
          DEMO ADMIN
        </span>
      </header>

      <section>
        <h2 className="mb-4 text-lg font-bold">Platform Overview</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <p className="text-xs text-slate-500">{item.title}</p>
              <p className="mt-3 text-2xl font-bold">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Admin Management</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            ["User Management", "Manage registered users"],
            ["KYC Management", "Review verification requests"],
            ["Deposit Management", "Review deposit records"],
            ["Withdrawal Management", "Review withdrawal records"],
            ["Trading Orders", "View buy and sell orders"],
            ["Brokerage Reports", "View broker revenue records"],
          ].map(([title, description]) => (
            <div
              key={title}
              className="rounded-lg border border-slate-200 p-4"
            >
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-xs text-slate-500">
                {description}
              </p>
              <span className="mt-3 inline-block text-xs font-semibold text-blue-600">
                Coming Soon
              </span>
            </div>
          ))}
        </div>
      </section>

      <p className="rounded-lg bg-amber-50 p-4 text-xs text-amber-800">
        Demo dashboard. No real customer funds, KYC records,
        trading orders or brokerage earnings are connected.
      </p>
    </main>
  );
}
