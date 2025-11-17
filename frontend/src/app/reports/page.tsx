"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { MonthSelector } from "@/components/MonthSelector";
import { PageHeader } from "@/components/PageHeader";
import { ReportApi } from "@/lib/api";
import { formatMonthKey, formatMonthLabel } from "@/lib/date";
import { ReportResponse } from "@/lib/types";
import { useRequireAuth } from "@/hooks/useAuth";

export default function ReportsPage() {
  const auth = useRequireAuth();
  const [month, setMonth] = useState(formatMonthKey(new Date()));
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!auth.token) return;
    setError(null);
    try {
      const data = await ReportApi.monthly("", month);
      setReport(data);
    } catch (err) {
      const e = err as { message: string; status?: number };
      if (e.status === 401) {
        setError("Session expired. Please log in again.");
        auth.logout();
        return;
      }
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.token, month]);

  return (
    <AppShell auth={auth}>
      <div className="space-y-6">
        <PageHeader
          title="Reports"
          subtitle={`Spending vs budget for ${formatMonthLabel(month)}`}
          actions={<MonthSelector value={month} onChange={setMonth} />}
        />

        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm shadow-slate-100">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">Category</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">Budget</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">Spent</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">Remaining</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report?.summary.map((row) => (
                <tr key={row.category.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">
                    <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: row.category.color }} />
                    {row.category.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">${row.budget.toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">${row.spent.toFixed(2)}</td>
                  <td className={`px-4 py-3 text-sm font-semibold ${row.remaining < 0 ? "text-red-600" : "text-emerald-700"}`}>
                    ${row.remaining.toFixed(2)}
                  </td>
                </tr>
              ))}
              {!report?.summary.length && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-sm text-slate-600">
                    No data available for this month.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
