
'use client';

import Link from 'next/link';
import ConnectButton from '@/components/wallet/ConnectButton';
import { usePathname } from 'next/navigation';
import {
  HomeIcon,
  StarIcon,
  WalletIcon,
  UserCircleIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  QuestionMarkCircleIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowTrendingUpIcon,
} from '@heroicons/react/24/outline';
import { useState } from 'react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: ChartBarIcon },
  { name: 'Stocks', href: '/stocks/RELIANCE', icon: ArrowTrendingUpIcon },
  { name: 'Portfolio', href: '/portfolio', icon: WalletIcon },
  { name: 'Markets', href: '/markets', icon: ChartBarIcon },
  { name: 'Settings', href: '/settings', icon: Cog6ToothIcon },
  { name: 'Help', href: '/help', icon: QuestionMarkCircleIcon },
];

const mobileNavigation = [
  { name: 'Home', href: '/', icon: HomeIcon },
  { name: 'Watchlist', href: '/watchlist', icon: StarIcon },
  { name: 'Portfolio', href: '/portfolio', icon: WalletIcon },
  { name: 'Profile', href: '/profile', icon: UserCircleIcon },
];

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#071329] text-white">

      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col border-r border-white/10 bg-[#0B1933]">
        <div className="p-6">
          <h1 className="text-2xl font-extrabold">
            India <span className="text-emerald-400">Trade Pro</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">Trade Smart. Grow Big.</p>
        </div>

        <nav className="flex-1 space-y-2 px-4">
          {navigation.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl p-3 text-sm font-semibold transition ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Header */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/10 bg-[#0B1933]/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-lg p-2 text-white lg:hidden"
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <XMarkIcon className="h-6 w-6" />
              ) : (
                <Bars3Icon className="h-6 w-6" />
              )}
            </button>

            <h1 className="text-lg font-bold lg:hidden">
              India <span className="text-emerald-400">Trade Pro</span>
            </h1>
          </div>

          <ConnectButton />
        </header>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="absolute left-0 right-0 z-50 border-b border-white/10 bg-[#0B1933] p-4 lg:hidden">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg p-3 text-slate-200 hover:bg-white/10"
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            ))}
          </div>
        )}

        {/* Main Content */}
        <main className="px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-4 border-t border-white/10 bg-[#0B1933]/95 px-2 pb-safe pt-2 backdrop-blur-lg lg:hidden">
          {mobileNavigation.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href ||
                  pathname.startsWith(item.href + '/');

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex flex-col items-center gap-1 rounded-xl py-2 text-xs font-medium transition ${
                  active ? 'text-emerald-400' : 'text-slate-400'
                }`}
              >
                <item.icon className="h-6 w-6" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
