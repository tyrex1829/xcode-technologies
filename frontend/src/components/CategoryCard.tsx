import { ReportRow } from "@/lib/types";

interface Props {
  data: ReportRow;
}

export function CategoryCard({ data }: Props) {
  const progress = data.budget > 0 ? Math.min((data.spent / data.budget) * 100, 150) : 0;
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-slate-50/60 p-5 shadow-sm shadow-slate-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full ring-4 ring-slate-100" style={{ backgroundColor: data.category.color }} />
          <p className="text-lg font-semibold text-slate-900">{data.category.name}</p>
        </div>
        {data.overBudget && (
          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-100">
            OVER BUDGET
          </span>
        )}
      </div>
      <div className="grid grid-cols-3 gap-3 text-sm text-slate-600">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Spent</p>
          <p className="text-base font-semibold text-slate-900">${data.spent.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Limit</p>
          <p className="text-base font-semibold text-slate-900">${data.budget.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Remaining</p>
          <p className={`text-base font-semibold ${data.remaining < 0 ? "text-red-600" : "text-emerald-600"}`}>
            ${data.remaining.toFixed(2)}
          </p>
        </div>
      </div>
      <div className="h-2 rounded-full bg-slate-100">
        <div
          className={`h-2 rounded-full ${data.overBudget ? "bg-red-500" : "bg-indigo-500"}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
