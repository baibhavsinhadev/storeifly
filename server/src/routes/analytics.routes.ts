import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { analyticsControllers } from "../controllers/index.js";

const router = Router();

router.get(
  "/merchant",
  requireAuth,
  requireRole(["merchant"]),
  analyticsControllers.getMerchantAnalytics,
);

router.get(
  "/platform",
  requireAuth,
  requireRole(["admin"]),
  analyticsControllers.getPlatformAnalytics,
);

export default router;
