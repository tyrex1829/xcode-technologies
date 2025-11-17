import { Request, Response } from "express";
import { z } from "zod";
import { Category } from "../models/Category";
import { Budget } from "../models/Budget";
import { Expense } from "../models/Expense";

const categorySchema = z.object({
  name: z.string().min(1),
  color: z.string().regex(/^#([0-9A-Fa-f]{3}){1,2}$/).optional(),
});

export const listCategories = async (req: Request, res: Response) => {
  const categories = await Category.find({ user: req.userId }).sort({ createdAt: 1 });
  return res.json(categories);
};

export const createCategory = async (req: Request, res: Response) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
  }

  const { name, color = "#3b82f6" } = parsed.data;
  const existing = await Category.findOne({ user: req.userId, name });
  if (existing) {
    return res.status(409).json({ message: "Category already exists" });
  }

  const category = await Category.create({ name, color, user: req.userId });
  return res.status(201).json(category);
};

export const updateCategory = async (req: Request, res: Response) => {
  const parsed = categorySchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
  }

  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    parsed.data,
    { new: true }
  );

  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }

  return res.json(category);
};

export const deleteCategory = async (req: Request, res: Response) => {
  const category = await Category.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }

  // Clean up related budgets and expenses for this user/category
  await Promise.all([
    Budget.deleteMany({ user: req.userId, category: category._id }),
    Expense.deleteMany({ user: req.userId, category: category._id }),
  ]);

  return res.json({ message: "Category deleted" });
};
