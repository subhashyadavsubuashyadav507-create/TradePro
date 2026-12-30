
const users = [
  {
    id: "ITP001",
    name: "Demo User",
    email: "demo@example.com",
    status: "Active",
    kyc: "Pending",
  },
  {
    id: "ITP002",
    name: "Test User",
    email: "test@example.com",
    status: "Active",
    kyc: "Verified",
  },
];

export default function AdminUsersPage() {
  return (
    <main className="min-h-screen bg-[#F6F8FB] p-4 text-slate-900 sm:p-8">
      <header className="rounded-2xl bg-[#172B4D] p-6 text-white">
        <p className="text-sm text-blue-200">India Trade Pro</p>
        <h1 className="mt-2 text-2xl font-bold">User Management</h1>
        <p className="mt-2 text-sm text-slate-300">
          Manage platform users
        </p>
        <span className="mt-4 inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs text-amber-300">
          DEMO DATA
        </span>
      </header>

      <section className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Users</p>
          <p className="mt-2 text-3xl font-bold">2</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active Users</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">2</p>
        </div>
      </section>

      <section className="mt-6 rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-4 text-lg font-bold">Registered Users</h2>

        <div className="space-y-4">
          {users.map((user) => (
            <div
              key={user.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold">{user.name}</h3>
                  <p className="text-xs text-slate-500">{user.id}</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-700">
                  {user.status}
                </span>
              </div>

              <p className="mt-3 text-sm">{user.email}</p>
              <p className="mt-2 text-sm text-slate-500">
                KYC Status: {user.kyc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <p className="mt-5 rounded-xl bg-amber-50 p-4 text-xs text-amber-800">
        Demo records only. No real customer information is connected.
      </p>
    </main>
  );
}
