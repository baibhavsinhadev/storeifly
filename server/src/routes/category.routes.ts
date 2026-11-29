import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { categoriesControllers } from "../controllers/index.js";

const router = Router();

router.get("/", categoriesControllers.getCategories);

router.post(
  "/",
  requireAuth,
  requireRole(["merchant"]),
  categoriesControllers.createCategory,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole(["merchant"]),
  categoriesControllers.deleteCategory,
);

export default router;
