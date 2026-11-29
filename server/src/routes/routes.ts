import { Router } from "express";
import categoryRouter from "./category.routes.js";
import uploadRouter from "./upload.routes.js";
import storeRouter from "./store.routes.js";

const router = Router();

router.use("/category", categoryRouter);
router.use("/upload", uploadRouter);
router.use("/store", storeRouter);

export default router;
