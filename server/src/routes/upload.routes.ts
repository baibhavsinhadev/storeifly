import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";
import { uploadControllers } from "../controllers/index.js";

const router = Router();

router.use(requireAuth);

router.post("/single", upload.single("image"), uploadControllers.uploadSingle);

router.post(
  "/multiple",
  upload.array("images", 5),
  uploadControllers.uploadMultiple,
);

router.post("/ai-transform", uploadControllers.aiTransform);
router.post("/ai-on-model", uploadControllers.aiOnModel);

export default router;
