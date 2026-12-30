
const requests = [
  {
    id: "KYC001",
    name: "Demo Customer 1",
    pan: "Pending",
    aadhaar: "Pending",
    status: "Pending",
  },
  {
    id: "KYC002",
    name: "Demo Customer 2",
    pan: "Verified",
    aadhaar: "Pending",
    status: "Pending",
  },
  {
    id: "KYC003",
    name: "Demo Customer 3",
    pan: "Verified",
    aadhaar: "Verified",
    status: "Approved",
  },
];

export default function AdminKycPage() {
  return (
    <main className="min-h-screen space-y-6 bg-[#F6F8FB] p-4 text-slate-900 sm:p-8">
      <header className="rounded-2xl bg-[#172B4D] p-6 text-white">
        <p className="text-sm text-blue-200">India Trade Pro</p>
        <h1 className="mt-2 text-2xl font-bold">KYC Management</h1>
        <p className="mt-2 text-sm text-slate-300">
          Customer verification dashboard
        </p>
        <span className="mt-4 inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs text-amber-300">
          DEMO DATA
        </span>
      </header>

      <section className="grid grid-cols-3 gap-3">
        {[
          ["Total Requests", "3"],
          ["Pending", "2"],
          ["Approved", "1"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-4 text-lg font-bold">Verification Requests</h2>

        <div className="space-y-4">
          {requests.map((request) => (
            <div
              key={request.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold">{request.name}</h3>
                  <p className="text-xs text-slate-500">{request.id}</p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-700">
                  {request.status}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-slate-500">PAN Status</p>
                  <p className="mt-1 font-semibold">{request.pan}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Aadhaar Status</p>
                  <p className="mt-1 font-semibold">{request.aadhaar}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="rounded-xl bg-amber-50 p-4 text-xs text-amber-800">
        Demo records only. No real Aadhaar, PAN or customer documents
        are stored or verified. Real KYC requires authorized verification.
      </p>
    </main>
  );
}
