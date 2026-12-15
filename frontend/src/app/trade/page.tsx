
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function TradePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/stocks/RELIANCE');
  }, [router]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
      <p>Opening India Trade Pro...</p>
    </main>
  );
}
