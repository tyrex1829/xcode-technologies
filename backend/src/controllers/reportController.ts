import { Request, Response } from "express";
import { Category } from "../models/Category";
import { Budget } from "../models/Budget";
import { Expense } from "../models/Expense";

export const monthlyReport = async (req: Request, res: Response) => {
  const month = req.query.month as string;
  if (!month) {
    return res.status(400).json({ message: "month query param (YYYY-MM) is required" });
  }

  const [year, m] = month.split("-");
  const start = new Date(Number(year), Number(m) - 1, 1);
  const end = new Date(Number(year), Number(m), 1);

  const [categories, budgets, expenses] = await Promise.all([
    Category.find({ user: req.userId }),
    Budget.find({ user: req.userId, month }),
    Expense.aggregate([
      {
        $match: {
          user: req.userId,
          date: { $gte: start, $lt: end },
        },
      },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
    ]),
  ]);

  const expenseMap = new Map<string, number>();
  expenses.forEach((e) => expenseMap.set(e._id.toString(), e.total));

  const budgetMap = new Map(budgets.map((b) => [b.category.toString(), b.limit]));

  const summary = categories.map((category) => {
    const id = category._id.toString();
    const spent = expenseMap.get(id) ?? 0;
    const budgetLimit = budgetMap.get(id) ?? 0;
    const remaining = budgetLimit - spent;
    return {
      category: {
        id,
        name: category.name,
        color: category.color,
      },
      spent,
      budget: budgetLimit,
      remaining,
      overBudget: remaining < 0,
    };
  });

  return res.json({ month, summary });
};
