
'use client';

import { useState } from 'react';

export default function ProfilePage() {
  const [mode, setMode] = useState<'login' | 'signup' | null>(null);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [message, setMessage] = useState('');

  function sendDemoOtp() {
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setMessage('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setOtpSent(true);
    setMessage('Demo OTP sent. Use 123456.');
  }

  function verifyOtp() {
    if (otp !== '123456') {
      setMessage('Incorrect OTP. Please try again.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setMessage('Please enter your name.');
      return;
    }
    setLoggedIn(true);
    setMessage('Demo login successful!');
    setMode(null);
    setOtpSent(false);
    setOtp('');
  }

  function logout() {
    setLoggedIn(false);
    setMode(null);
    setMobile('');
    setName('');
    setOtp('');
    setOtpSent(false);
    setMessage('You are logged out of this demo session.');
  }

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
          {loggedIn && name ? name.charAt(0).toUpperCase() : 'U'}
        </div>

        <h2 className="mt-4 text-xl font-bold">
          {loggedIn && name ? name : 'Demo User'}
        </h2>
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
          <span>{loggedIn && name ? name : 'Demo User'}</span>
        </div>

        <div className="flex justify-between border-b border-white/10 py-3 text-sm">
          <span className="text-slate-400">Mobile Number</span>
          <span>{loggedIn ? mobile : 'Not added'}</span>
        </div>

        <div className="flex justify-between py-3 text-sm">
          <span className="text-slate-400">Account Type</span>
          <span className="text-emerald-400">Demo</span>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-[#10213F] p-5">
        <h2 className="font-bold">Account Access</h2>

        {!loggedIn && (
          <>
            <button
              onClick={() => {
                setMode('login');
                setOtpSent(false);
                setMessage('');
              }}
              className="w-full rounded-xl bg-blue-600 p-3 font-semibold"
            >
              Login
            </button>

            <button
              onClick={() => {
                setMode('signup');
                setOtpSent(false);
                setMessage('');
              }}
              className="w-full rounded-xl border border-emerald-500 p-3 font-semibold text-emerald-400"
            >
              Create New Account
            </button>
          </>
        )}

        {mode && !loggedIn && (
          <div className="space-y-3">
            <h3 className="font-semibold">
              {mode === 'login' ? 'Login to India Trade Pro' : 'Create Account'}
            </h3>

            {mode === 'signup' && (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl bg-[#172B4D] p-3 text-white"
              />
            )}

            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="Enter 10-digit mobile number"
              className="w-full rounded-xl bg-[#172B4D] p-3 text-white"
            />

            {!otpSent ? (
              <button
                onClick={sendDemoOtp}
                className="w-full rounded-xl bg-emerald-600 p-3 font-semibold"
              >
                Send Demo OTP
              </button>
            ) : (
              <>
                <p className="text-sm text-emerald-400">
                  Demo OTP: 123456
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full rounded-xl bg-[#172B4D] p-3 text-white"
                />
                <button
                  onClick={verifyOtp}
                  className="w-full rounded-xl bg-blue-600 p-3 font-semibold"
                >
                  Verify OTP
                </button>
              </>
            )}

            <button
              onClick={() => {
                setMode(null);
                setOtpSent(false);
                setMessage('');
              }}
              className="w-full rounded-xl border border-white/20 p-3 text-sm"
            >
              Cancel
            </button>
          </div>
        )}

        {loggedIn && (
          <button
            onClick={logout}
            className="w-full rounded-xl bg-red-600 p-3 font-semibold"
          >
            Logout
          </button>
        )}

        {message && (
          <p aria-live="polite" className="rounded-lg bg-blue-500/10 p-3 text-sm text-blue-200">
            {message}
          </p>
        )}
      </section>

      <p className="rounded-xl bg-blue-500/10 p-4 text-xs text-blue-200">
        Demo only. OTP 123456 is a fixed test code. No real SMS, account
        authentication or personal financial information is stored.
      </p>
    </main>
  );
}
