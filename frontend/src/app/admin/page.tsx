
export default function AdminDashboard() {
  const stats = [
    { title: "Total Users", value: "1,250" },
    { title: "Total Earnings", value: "₹25,000" },
    { title: "Broker Commission", value: "₹12,500" },
    { title: "Monthly Income", value: "₹5,000" },
  ];

  return (
    <main className="min-h-screen bg-slate-100 p-5">
      <header className="rounded-xl bg-slate-900 p-6 text-white">
        <h1 className="text-2xl font-bold">India Trade Pro</h1>
        <p>Founder Admin Dashboard</p>
        <p className="mt-3 text-green-400">DEMO MODE</p>
      </header>

      <h2 className="my-5 text-xl font-bold">
        Dashboard Overview
      </h2>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {stats.map((item) => (
          <div key={item.title} className="rounded-xl bg-white p-5 shadow">
            <p className="text-gray-500">{item.title}</p>
            <h3 className="mt-3 text-2xl font-bold text-green-700">
              {item.value}
            </h3>
          </div>
        ))}
      </section>

      <section className="mt-6 rounded-xl bg-white p-5 shadow">
        <h2 className="text-lg font-bold">Commission Payments</h2>
        <p className="mt-3">Pending Commission: ₹2,500</p>
        <p className="mt-2">Paid Commission: ₹10,000</p>
        <p className="mt-3 text-sm text-gray-500">
          Demo figures only. Real payments are not enabled.
        </p>
      </section>

      <section className="mt-6 rounded-xl bg-white p-5 shadow">
        <h2 className="text-lg font-bold">Admin Features</h2>
        <ul className="mt-3 space-y-2">
          <li>User Management</li>
          <li>Trading Activity</li>
          <li>Broker Commission Records</li>
          <li>Monthly Revenue Reports</li>
          <li>Bank Payout Records</li>
        </ul>
      </section>
    </main>
  );
}
