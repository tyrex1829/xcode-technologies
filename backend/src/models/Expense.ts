import { Schema, model, Document, Types } from "mongoose";

export interface IExpense extends Document {
  user: Types.ObjectId;
  category: Types.ObjectId;
  amount: number;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
  },
  { timestamps: true }
);

expenseSchema.index({ user: 1, date: 1 });

export const Expense = model<IExpense>("Expense", expenseSchema);
