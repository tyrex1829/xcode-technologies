export interface User {
  id: string;
  email: string;
  name?: string | null;
}

export interface Category {
  _id: string;
  name: string;
  color: string;
}

export interface Budget {
  _id?: string;
  user?: string;
  category: { _id: string; name: string; color: string } | string;
  month: string;
  limit: number;
}

export interface Expense {
  _id: string;
  category: Category;
  amount: number;
  date: string;
  createdAt?: string;
}

export interface ReportRow {
  category: { id: string; name: string; color: string };
  spent: number;
  budget: number;
  remaining: number;
  overBudget: boolean;
}

export interface ReportResponse {
  month: string;
  summary: ReportRow[];
}
