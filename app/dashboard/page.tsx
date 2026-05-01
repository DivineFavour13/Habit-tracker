'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import HabitList from '@/components/habits/HabitList';

export default function DashboardPage() {
  const { session, isLoading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !session) {
      router.replace('/login');
    }
  }, [isLoading, session, router]);

  if (isLoading || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  function handleLogout() {
    logout();
    router.push('/login');
  }

  return (
    <main
      data-testid="dashboard-page"
      className="min-h-screen max-w-lg mx-auto px-4 py-6"
    >
      <header className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-400 flex items-center justify-center">
              <svg
                className="w-4 h-4 text-emerald-950"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h1 className="text-lg font-bold text-white">Habit Tracker</h1>
          </div>
          <p className="text-slate-400 text-sm">{session.email}</p>
        </div>

        <button
          data-testid="auth-logout-button"
          onClick={handleLogout}
          className="text-sm text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl px-3 py-1.5 transition-all"
        >
          Log out
        </button>
      </header>

      <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl px-4 py-3 mb-6">
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
          Today
        </p>
        <p className="text-white font-semibold mt-0.5">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      <HabitList />
    </main>
  );
}
