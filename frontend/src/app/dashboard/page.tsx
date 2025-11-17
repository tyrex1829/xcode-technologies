"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { CategoryCard } from "@/components/CategoryCard";
import { ExpenseModal } from "@/components/ExpenseModal";
import { MonthSelector } from "@/components/MonthSelector";
import { PageHeader } from "@/components/PageHeader";
import { CategoryApi, ReportApi } from "@/lib/api";
import { formatMonthKey, formatMonthLabel } from "@/lib/date";
import { Category, ReportResponse } from "@/lib/types";
import { useRequireAuth } from "@/hooks/useAuth";

export default function DashboardPage() {
  const auth = useRequireAuth();
  const [month, setMonth] = useState(formatMonthKey(new Date()));
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expenseOpen, setExpenseOpen] = useState(false);

  const summaryTotals = useMemo(() => {
    const spent = report?.summary.reduce((acc, cur) => acc + cur.spent, 0) ?? 0;
    const budget = report?.summary.reduce((acc, cur) => acc + cur.budget, 0) ?? 0;
    return { spent, budget, remaining: budget - spent };
  }, [report]);

  const loadData = async () => {
    if (!auth.token) return;
    setLoading(true);
    setError(null);
    try {
      const [summary, cats] = await Promise.all([
        ReportApi.monthly("", month),
        CategoryApi.list(),
      ]);
      setReport(summary);
      setCategories(cats);
    } catch (err) {
      const e = err as { message: string; status?: number };
      if (e.status === 401) {
        setError("Session expired. Please log in again.");
        auth.logout();
        return;
      }
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.token, month]);

  return (
    <AppShell auth={auth} onAddExpense={() => setExpenseOpen(true)}>
      <div className="space-y-8">
        <PageHeader
          title="Dashboard"
          subtitle={`Overview for ${formatMonthLabel(month)}`}
          actions={<MonthSelector value={month} onChange={setMonth} />}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <SummaryCard label="Total Budget" value={summaryTotals.budget} tone="indigo" />
          <SummaryCard label="Total Spent" value={summaryTotals.spent} tone="slate" />
          <SummaryCard label="Remaining" value={summaryTotals.remaining} tone={summaryTotals.remaining >= 0 ? "emerald" : "red"} />
        </div>

        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        {loading ? (
          <div className="rounded-2xl bg-white px-4 py-10 text-center text-slate-600 shadow-sm">Loading data...</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {report?.summary.length ? (
              report.summary.map((row) => <CategoryCard key={row.category.id} data={row} />)
            ) : (
              <EmptyState />
            )}
          </div>
        )}
      </div>

      {auth.token && (
        <ExpenseModal
          open={expenseOpen}
          onClose={() => setExpenseOpen(false)}
          token={auth.token}
          categories={categories}
          onCreated={() => {
            setExpenseOpen(false);
            loadData();
          }}
        />
      )}
    </AppShell>
  );
}

function SummaryCard({ label, value, tone }: { label: string; value: number; tone: "indigo" | "slate" | "emerald" | "red" }) {
  const text = {
    indigo: "text-indigo-700",
    slate: "text-slate-800",
    emerald: "text-emerald-700",
    red: "text-red-700",
  }[tone];
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm shadow-slate-100">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-2 text-3xl font-bold ${text}`}>${value.toFixed(2)}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 py-10 text-center text-slate-500">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">🧭</div>
      <p className="text-lg font-semibold text-slate-800">No data yet</p>
      <p className="max-w-md text-sm text-slate-500">
        Add categories, set your monthly budgets, and track expenses to see insights here.
      </p>
    </div>
  );
}
