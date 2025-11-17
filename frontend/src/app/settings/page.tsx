"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { MonthSelector } from "@/components/MonthSelector";
import { PageHeader } from "@/components/PageHeader";
import { BudgetApi, CategoryApi } from "@/lib/api";
import { formatMonthKey } from "@/lib/date";
import { Budget, Category } from "@/lib/types";
import { useRequireAuth } from "@/hooks/useAuth";

export default function SettingsPage() {
  const auth = useRequireAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [month, setMonth] = useState(formatMonthKey(new Date()));
  const [newCategory, setNewCategory] = useState({ name: "", color: "#6366f1" });
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setError(null);
    try {
      const [cats, budgetList] = await Promise.all([
        CategoryApi.list(),
        BudgetApi.list("", month),
      ]);
      setCategories(cats);
      setBudgets(budgetList);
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
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.token, month]);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.token) return;
    setError(null);
    try {
      await CategoryApi.create(auth.token, newCategory);
      setNewCategory({ name: "", color: "#6366f1" });
      loadData();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!auth.token) return;
    try {
      await CategoryApi.remove(auth.token, id);
      loadData();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleSaveBudget = async (categoryId: string, limit: number) => {
    if (!auth.token) return;
    try {
      await BudgetApi.upsert(auth.token, { categoryId, month, limit });
      loadData();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleDeleteBudget = async (id?: string) => {
    if (!auth.token || !id) return;
    try {
      await BudgetApi.remove(auth.token, id);
      loadData();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const budgetForCategory = (categoryId: string) =>
    budgets.find((b) => (typeof b.category === "string" ? b.category : b.category._id) === categoryId);

  return (
    <AppShell auth={auth}>
      <div className="space-y-8">
        <PageHeader title="Settings" subtitle="Manage categories and monthly budgets" />
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm shadow-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">Categories</h2>
            <form className="flex flex-wrap items-center gap-3" onSubmit={handleAddCategory}>
              <input
                required
                type="text"
                value={newCategory.name}
                placeholder="Category name"
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                className="w-40 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <input
                type="color"
                value={newCategory.color}
                onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
                className="h-10 w-16 cursor-pointer rounded-lg border border-slate-200"
              />
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                Add
              </button>
            </form>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {categories.map((c) => (
              <div key={c._id} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="font-medium text-slate-800">{c.name}</span>
                </div>
                <button
                  onClick={() => handleDeleteCategory(c._id)}
                  className="text-sm text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            ))}
            {!categories.length && (
              <p className="py-3 text-sm text-slate-600">No categories yet. Add one to get started.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm shadow-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">Budgets</h2>
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600">Month</span>
              <MonthSelector value={month} onChange={setMonth} />
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {categories.map((c) => {
              const existing = budgetForCategory(c._id);
              return (
                <div key={c._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3">
                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="font-medium text-slate-800">{c.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      defaultValue={existing?.limit ?? 0}
                      onBlur={(e) => handleSaveBudget(c._id, Number(e.target.value))}
                      className="w-28 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    {existing?._id && (
                      <button
                        onClick={() => handleDeleteBudget(existing._id)}
                        className="text-sm text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {!categories.length && (
              <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                Add categories first to start assigning budgets.
              </p>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
