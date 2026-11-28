import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";
import { uploadControllers } from "../controllers/index.js";

const uploadRouter = Router();

uploadRouter.post(
  "/single",
  requireAuth,
  upload.single("image"),
  uploadControllers.uploadSingle,
);

uploadRouter.post(
  "/multiple",
  requireAuth,
  upload.array("images", 5),
  uploadControllers.uploadMultiple,
);

uploadRouter.post("/ai-transform", requireAuth, uploadControllers.aiTransform);
uploadRouter.post("/ai-on-model", requireAuth, uploadControllers.aiOnModel);

export default uploadRouter;
