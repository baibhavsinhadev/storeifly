import { Router } from "express";
import categoryRouter from "./category.routes.js";
import uploadRouter from "./upload.routes.js";

const router = Router();

router.use("/category", categoryRouter);
router.use("/upload", uploadRouter);

export default router;
