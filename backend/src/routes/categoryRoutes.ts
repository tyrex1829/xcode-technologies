import { Router } from "express";
import { auth } from "../middleware/auth";
import { createCategory, deleteCategory, listCategories, updateCategory } from "../controllers/categoryController";

const router = Router();

router.use(auth);
router.get("/", listCategories);
router.post("/", createCategory);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

export default router;
