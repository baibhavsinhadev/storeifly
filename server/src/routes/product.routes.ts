import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { productControllers } from "../controllers/index.js";

const productRouter = Router();

// Protected store management routes
productRouter.use(requireAuth, requireRole(["merchant"]));

productRouter.post("/", productControllers.createProduct);
productRouter.patch("/:id", productControllers.updateProduct);
productRouter.delete("/:id", productControllers.deleteProduct);

export default productRouter;
