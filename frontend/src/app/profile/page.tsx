
'use client';

import { useState } from 'react';

export default function ProfilePage() {
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);

  return (
    <main className="space-y-6 text-white">
      <section>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your India Trade Pro account
        </p>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#10213F] p-6 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold">
          U
        </div>

        <h2 className="mt-4 text-xl font-bold">Demo User</h2>
        <p className="mt-1 text-sm text-slate-400">
          India Trade Pro Member
        </p>

        <span className="mt-4 inline-block rounded-full bg-emerald-500/15 px-4 py-1 text-sm text-emerald-400">
          Demo Account
        </span>
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-[#10213F] p-5">
        <h2 className="font-bold">Account Information</h2>

        <div className="flex justify-between border-b border-white/10 py-3 text-sm">
          <span className="text-slate-400">Name</span>
          <span>Demo User</span>
        </div>

        <div className="flex justify-between border-b border-white/10 py-3 text-sm">
          <span className="text-slate-400">Mobile Number</span>
          <span>Not added</span>
        </div>

        <div className="flex justify-between py-3 text-sm">
          <span className="text-slate-400">Account Type</span>
          <span className="text-emerald-400">Demo</span>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-[#10213F] p-5">
        <h2 className="font-bold">Account Access</h2>

        <button
          onClick={() => {
            setShowLogin(!showLogin);
            setShowSignup(false);
          }}
          className="w-full rounded-xl bg-blue-600 p-3 font-semibold"
        >
          Login
        </button>

        <button
          onClick={() => {
            setShowSignup(!showSignup);
            setShowLogin(false);
          }}
          className="w-full rounded-xl border border-emerald-500 p-3 font-semibold text-emerald-400"
        >
          Create New Account
        </button>

        {showLogin && (
          <div className="space-y-3">
            <h3 className="font-semibold">Login to India Trade Pro</h3>
            <input
              type="tel"
              placeholder="Enter mobile number"
              className="w-full rounded-xl bg-[#172B4D] p-3 text-white"
            />
            <p className="text-xs text-slate-400">
              Login authentication will be connected to the backend.
            </p>
          </div>
        )}

        {showSignup && (
          <div className="space-y-3">
            <h3 className="font-semibold">Create Account</h3>
            <input
              type="text"
              placeholder="Enter your name"
              className="w-full rounded-xl bg-[#172B4D] p-3 text-white"
            />
            <input
              type="tel"
              placeholder="Enter mobile number"
              className="w-full rounded-xl bg-[#172B4D] p-3 text-white"
            />
            <p className="text-xs text-slate-400">
              Signup authentication will be connected to the backend.
            </p>
          </div>
        )}
      </section>

      <p className="rounded-xl bg-blue-500/10 p-4 text-xs text-blue-200">
        This is a demo profile. No real personal or financial information is stored.
      </p>
    </main>
  );
}
