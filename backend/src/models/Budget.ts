import { Schema, model, Document, Types } from "mongoose";

export interface IBudget extends Document {
  user: Types.ObjectId;
  category: Types.ObjectId;
  month: string; // YYYY-MM
  limit: number;
  createdAt: Date;
  updatedAt: Date;
}

const budgetSchema = new Schema<IBudget>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    month: { type: String, required: true },
    limit: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

budgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

export const Budget = model<IBudget>("Budget", budgetSchema);
