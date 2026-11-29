import { Router } from "express";
import { orderControllers } from "../controllers/index.js";
import {
  optionalAuth,
  requireAuth,
  requireRole,
} from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/checkout", optionalAuth, orderControllers.createOrder);
router.get("/receipt/:orderIdentifier", orderControllers.getOrderReciept);

router.get(
  "/customer/my-orders",
  requireAuth,
  orderControllers.getCustomerOrders,
);

router.use("/merchant", requireAuth, requireRole(["merchant"]));

router.get("/merchant", orderControllers.getMerchantOrders);
router.patch("/merchant/:id/status", orderControllers.updateOrderStatus);

export default router;
