import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { productControllers } from "../controllers/index.js";

const router = Router();

router.use(requireAuth, requireRole(["merchant"]));

router.post("/", productControllers.createProduct);
router.patch("/:id", productControllers.updateProduct);
router.delete("/:id", productControllers.deleteProduct);

export default router;
