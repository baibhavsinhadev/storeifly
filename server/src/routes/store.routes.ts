import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { storeControllers } from "../controllers/index.js";

const router = Router();

router.use(requireAuth);

router.post("/", requireRole(["merchant"]), storeControllers.createStore);
router.get("/me", requireRole(["merchant"]), storeControllers.getMyStore);
router.put("/me", requireRole(["merchant"]), storeControllers.updateMyStore);
router.post("/onboard-merchant", storeControllers.onboardMerchant);

router.get("/admin/all", requireRole(["admin"]), storeControllers.getAllStores);

router.get(
  "/admin/merchants",
  requireRole(["admin"]),
  storeControllers.getAllMerchants,
);

router.patch(
  "/admin/:storeId/status",
  requireRole(["admin"]),
  storeControllers.toggleStoreStatus,
);

export default router;
