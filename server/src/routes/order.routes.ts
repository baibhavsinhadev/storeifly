import { Router } from "express";
import { orderControllers } from "../controllers/index.js";
import {
  optionalAuth,
  requireAuth,
  requireRole,
} from "../middlewares/auth.middleware.js";

const orderRouter = Router();

// Public checkout & receipts
orderRouter.post("/checkout", optionalAuth, orderControllers.createOrder);
orderRouter.get("/receipt/:orderIdentifier", orderControllers.getOrderReciept);

// Customer order history
orderRouter.get(
  "/customer/my-orders",
  requireAuth,
  orderControllers.getCustomerOrders,
);

// Merchant orders
orderRouter.get(
  "/merchant",
  requireAuth,
  requireRole(["merchant"]),
  orderControllers.getMerchantOrders,
);

orderRouter.patch(
  "/merchant/:id/status",
  requireAuth,
  requireRole(["merchant"]),
  orderControllers.updateOrderStatus,
);

export default orderRouter;
