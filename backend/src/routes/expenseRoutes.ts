import { Router } from "express";
import { auth } from "../middleware/auth";
import { createExpense, deleteExpense, listExpenses } from "../controllers/expenseController";

const router = Router();

router.use(auth);
router.get("/", listExpenses);
router.post("/", createExpense);
router.delete("/:id", deleteExpense);

export default router;
