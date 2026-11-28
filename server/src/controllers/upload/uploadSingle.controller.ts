import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";

import { uploadToCloudinary } from "../../utils/cloudinary.js";
import { NODE_ENV } from "../../configs/server.config.js";

const uploadSingle = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "No image file provided",
      });

      return;
    }

    const url = await uploadToCloudinary(req.file.buffer, "storeifly", {
      mimetype: req.file.mimetype,
      filename: req.file.originalname,
    }).catch(
      () =>
        `data:${req.file!.mimetype};base64,${req.file!.buffer.toString("base64")}`,
    );

    res.json({ success: true, url });
  } catch (error: unknown) {
    console.error(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to upload image",
    });
  }
};

export default uploadSingle;
