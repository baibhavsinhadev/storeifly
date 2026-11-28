import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { categoriesControllers } from "../controllers/index.js";

const categoryRouter = Router();

// Public / customer can view categories
categoryRouter.get("/", categoriesControllers.getCategories);

// Merchant can manage categories
categoryRouter.post(
  "/",
  requireAuth,
  requireRole(["merchant"]),
  categoriesControllers.createCategory,
);

categoryRouter.delete(
  "/:id",
  requireAuth,
  requireRole(["merchant"]),
  categoriesControllers.deleteCategory,
);

export default categoryRouter;
