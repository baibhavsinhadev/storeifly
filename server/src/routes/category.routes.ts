import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import {
  createCategory,
  deleteCategory,
  getCategories,
} from "../controllers/index.js";

const categoryRouter = Router();

// Public / customer can view categories
categoryRouter.get("/", getCategories);

// Merchant can manage categories
categoryRouter.post(
  "/",
  requireAuth,
  requireRole(["merchant"]),
  createCategory,
);

categoryRouter.delete(
  "/:id",
  requireAuth,
  requireRole(["merchant"]),
  deleteCategory,
);

export default categoryRouter;
