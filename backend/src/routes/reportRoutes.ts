import { Router } from "express";
import { auth } from "../middleware/auth";
import { monthlyReport } from "../controllers/reportController";

const router = Router();

router.use(auth);
router.get("/monthly", monthlyReport);

export default router;
