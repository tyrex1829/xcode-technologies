import { Request, Response } from "express";
import { z } from "zod";
import { Budget } from "../models/Budget";
import { Category } from "../models/Category";

const upsertSchema = z.object({
  categoryId: z.string(),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  limit: z.number().nonnegative(),
});

export const listBudgets = async (req: Request, res: Response) => {
  const month = req.query.month as string;
  if (!month) {
    return res.status(400).json({ message: "month query param (YYYY-MM) is required" });
  }

  const budgets = await Budget.find({ user: req.userId, month }).populate("category");
  return res.json(budgets);
};

export const upsertBudget = async (req: Request, res: Response) => {
  const parsed = upsertSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
  }
  const { categoryId, month, limit } = parsed.data;

  const category = await Category.findOne({ _id: categoryId, user: req.userId });
  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }

  const budget = await Budget.findOneAndUpdate(
    { user: req.userId, category: categoryId, month },
    { limit },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).populate("category");

  return res.status(201).json(budget);
};

export const deleteBudget = async (req: Request, res: Response) => {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!budget) {
    return res.status(404).json({ message: "Budget not found" });
  }
  return res.json({ message: "Budget deleted" });
};
