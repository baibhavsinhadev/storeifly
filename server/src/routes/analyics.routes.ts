import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { analyticsControllers } from "../controllers/index.js";

const analyticsRouter = Router();

analyticsRouter.get(
  "/merchant",
  requireAuth,
  requireRole(["merchant"]),
  analyticsControllers.getMerchantAnalytics,
);

analyticsRouter.get(
  "/platform",
  requireAuth,
  requireRole(["admin"]),
  analyticsControllers.getPlatformAnalytics,
);

export default analyticsRouter;
