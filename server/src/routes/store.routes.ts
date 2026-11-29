import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { storeControllers } from "../controllers/index.js";

const storeRouter = Router();

// Merchant Routes
storeRouter.post("/", requireAuth, storeControllers.createStore);
storeRouter.get("/me", requireAuth, storeControllers.getMyStore);
storeRouter.put("/me", requireAuth, storeControllers.updateMyStore);
storeRouter.post(
  "/onboard-merchant",
  requireAuth,
  storeControllers.onboardMerchant,
);

// Platform Admin Routes
storeRouter.get(
  "/admin/all",
  requireAuth,
  requireRole(["admin"]),
  storeControllers.getAllStores,
);

storeRouter.get(
  "/admin/merchants",
  requireAuth,
  requireRole(["admin"]),
  storeControllers.getAllMerchants,
);

storeRouter.patch(
  "/admin/:storeId/status",
  requireAuth,
  requireRole(["admin"]),
  storeControllers.toggleStoreStatus,
);

export default storeRouter;
