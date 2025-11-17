import axios from "axios";
import { Budget, Category, Expense, ReportResponse, User } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api";

type ApiError = Error & { status?: number };

// Helper functions defined BEFORE interceptor
const getTokenFromCookies = () => {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((row) => row.startsWith("budget_token="));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
};

const setTokenCookie = (token: string) => {
  if (typeof document === "undefined") return;
  const maxAge = 60 * 60 * 24 * 7; // 7 days
  document.cookie = `budget_token=${encodeURIComponent(token)}; path=/; max-age=${maxAge}; SameSite=Lax`;
};

const clearTokenCookie = () => {
  if (typeof document === "undefined") return;
  document.cookie = "budget_token=; path=/; max-age=0; SameSite=Lax";
};

const client = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

client.interceptors.request.use((config) => {
  // Attempt to read token from cookies first, then fallback to localStorage
  if (!config.headers.Authorization) {
    let token = getTokenFromCookies();

    // Fallback to localStorage if cookie not found (for cross-origin requests)
    if (!token && typeof window !== "undefined") {
      const stored = localStorage.getItem("budget-tracker-auth");
      console.log("[AUTH DEBUG] localStorage value:", stored);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          token = parsed.token;
          console.log("[AUTH DEBUG] Token from localStorage:", token ? "FOUND" : "NULL");
        } catch (err) {
          console.error("[AUTH DEBUG] Failed to parse localStorage:", err);
        }
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("[AUTH DEBUG] Authorization header set for:", config.url);
    } else {
      console.warn("[AUTH DEBUG] No token found for request:", config.url);
    }
  }
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (error) => {
    const err = new Error(error?.response?.data?.message || "Request failed") as ApiError;
    err.status = error?.response?.status;
    throw err;
  }
);

export const AuthApi = {
  signup: async (payload: { email: string; password: string; name?: string }) => {
    const res = await client.post<{ token: string; user: User }>("/auth/signup", payload);
    setTokenCookie(res.data.token);
    return res.data;
  },
  login: async (payload: { email: string; password: string }) => {
    const res = await client.post<{ token: string; user: User }>("/auth/login", payload);
    setTokenCookie(res.data.token);
    return res.data;
  },
  clearTokenCookie,
};

export const CategoryApi = {
  list: () => client.get<Category[]>("/categories").then((res) => res.data),
  create: (_token: string, payload: { name: string; color: string }) =>
    client.post<Category>("/categories", payload).then((res) => res.data),
  update: (_token: string, id: string, payload: Partial<{ name: string; color: string }>) =>
    client.put<Category>(`/categories/${id}`, payload).then((res) => res.data),
  remove: (_token: string, id: string) => client.delete<{ message: string }>(`/categories/${id}`).then((res) => res.data),
};

export const BudgetApi = {
  list: (_token: string, month: string) =>
    client.get<Budget[]>(`/budgets?month=${month}`).then((res) => res.data),
  upsert: (_token: string, payload: { categoryId: string; month: string; limit: number }) =>
    client.post<Budget>("/budgets", payload).then((res) => res.data),
  remove: (_token: string, id: string) => client.delete<{ message: string }>(`/budgets/${id}`).then((res) => res.data),
};

export const ExpenseApi = {
  list: (_token: string, params?: { month?: string; categoryId?: string }) => {
    const search = new URLSearchParams();
    if (params?.month) search.append("month", params.month);
    if (params?.categoryId) search.append("categoryId", params.categoryId);
    const query = search.toString() ? `?${search.toString()}` : "";
    return client.get<Expense[]>(`/expenses${query}`).then((res) => res.data);
  },
  create: (_token: string, payload: { categoryId: string; amount: number; date: string }) =>
    client.post<{ expense: Expense; withinBudget: boolean }>("/expenses", payload).then((res) => res.data),
  remove: (_token: string, id: string) =>
    client.delete<{ message: string }>(`/expenses/${id}`).then((res) => res.data),
};

export const ReportApi = {
  monthly: (_token: string, month: string) =>
    client.get<ReportResponse>(`/reports/monthly?month=${month}`).then((res) => res.data),
};

export const TokenCookie = { setTokenCookie, clearTokenCookie, getTokenFromCookies };
