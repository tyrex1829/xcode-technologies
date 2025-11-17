import { Router } from "express";
import { auth } from "../middleware/auth";
import { deleteBudget, listBudgets, upsertBudget } from "../controllers/budgetController";

const router = Router();

router.use(auth);
router.get("/", listBudgets);
router.post("/", upsertBudget);
router.delete("/:id", deleteBudget);

export default router;
