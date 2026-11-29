import { Router } from "express";

import categoryRouter from "./category.routes.js";
import uploadRouter from "./upload.routes.js";
import storeRouter from "./store.routes.js";
import productRouter from "./product.routes.js";
import orderRouter from "./order.routes.js";
import analyticsRouter from "./analytics.routes.js";

const router = Router();

router.use("/category", categoryRouter);
router.use("/upload", uploadRouter);
router.use("/store", storeRouter);
router.use("/product", productRouter);
router.use("/orders", orderRouter);
router.use("/analytics", analyticsRouter);

export default router;
