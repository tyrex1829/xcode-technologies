"use client";

import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { useAuth } from "@/hooks/useAuth";

interface Props {
  children: ReactNode;
  onAddExpense?: () => void;
  auth: ReturnType<typeof useAuth>;
}

export function AppShell({ children, onAddExpense, auth: providedAuth }: Props) {
  const auth = providedAuth;
  if (!auth?.ready) return null;

  return (
    <div className="min-h-screen ui-shell bg-transparent">
      <header className="border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">Budget-Aware</p>
            <p className="text-xl font-semibold text-slate-900">Stay on top of your spending</p>
          </div>
          {auth.user && (
            <div className="flex items-center gap-3 rounded-full bg-slate-50 px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-200">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white text-base font-semibold">
                {auth.user.email.slice(0, 1).toUpperCase()}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="font-semibold text-slate-900">{auth.user.name || auth.user.email}</p>
                <button onClick={auth.logout} className="text-indigo-600 hover:underline">
                  Logout
                </button>
              </div>
              <button onClick={auth.logout} className="sm:hidden text-indigo-600 hover:underline">
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 pb-32 md:pb-16">
        <div className="ui-panel p-6">
          {children}
        </div>
      </main>
      <Navbar onAddExpense={onAddExpense} />
    </div>
  );
}
