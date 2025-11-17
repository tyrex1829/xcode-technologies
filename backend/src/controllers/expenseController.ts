import { Request, Response } from "express";
import { z } from "zod";
import { Expense } from "../models/Expense";
import { Category } from "../models/Category";
import { Budget } from "../models/Budget";
import { toMonthKey } from "../utils/date";

const expenseSchema = z.object({
  categoryId: z.string(),
  amount: z.number().positive(),
  date: z.string().transform((value) => new Date(value)),
});

export const listExpenses = async (req: Request, res: Response) => {
  const { month, categoryId } = req.query;
  const filter: Record<string, unknown> = { user: req.userId };

  if (month) {
    const [year, m] = (month as string).split("-");
    const start = new Date(Number(year), Number(m) - 1, 1);
    const end = new Date(Number(year), Number(m), 1);
    filter.date = { $gte: start, $lt: end };
  }

  if (categoryId) {
    filter.category = categoryId;
  }

  const expenses = await Expense.find(filter).populate("category").sort({ date: -1 });
  return res.json(expenses);
};

export const createExpense = async (req: Request, res: Response) => {
  const parsed = expenseSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
  }
  const { categoryId, amount, date } = parsed.data;

  const category = await Category.findOne({ _id: categoryId, user: req.userId });
  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }

  const expense = await Expense.create({
    user: req.userId,
    category: categoryId,
    amount,
    date,
  });

  const monthKey = toMonthKey(date);
  const budget = await Budget.findOne({ user: req.userId, category: categoryId, month: monthKey });
  let withinBudget = true;

  if (budget) {
    const [spending] = await Expense.aggregate([
      { $match: { user: req.userId, category: category._id, date: { $gte: new Date(date.getFullYear(), date.getMonth(), 1), $lt: new Date(date.getFullYear(), date.getMonth() + 1, 1) } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const total = spending?.total ?? 0;
    withinBudget = total <= budget.limit;
  }

  return res.status(201).json({ expense, withinBudget });
};

export const deleteExpense = async (req: Request, res: Response) => {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!expense) {
    return res.status(404).json({ message: "Expense not found" });
  }
  return res.json({ message: "Expense deleted" });
};
