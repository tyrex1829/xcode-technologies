"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface Props {
  onAddExpense?: () => void;
}

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/reports", label: "Reports", icon: "📈" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export function Navbar({ onAddExpense }: Props) {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-4 left-1/2 z-40 flex w-[94%] max-w-3xl -translate-x-1/2 items-center justify-between rounded-full bg-white px-3 py-2 shadow-2xl shadow-slate-300/50 ring-1 ring-slate-200 backdrop-blur-md md:max-w-4xl">
      <div className="flex flex-1 items-center justify-evenly gap-2 text-sm font-medium text-slate-600 md:gap-4">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 rounded-full px-4 py-2 transition ${
                active ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200" : "hover:bg-slate-100"
              }`}
            >
              <span>{item.icon}</span>
              <span className="hidden sm:block">{item.label}</span>
            </Link>
          );
        })}
      </div>
      <button
        onClick={onAddExpense}
        className="ml-2 flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-500"
      >
        <span>➕</span>
        <span className="hidden sm:block">Add Expense</span>
      </button>
    </nav>
  );
}
