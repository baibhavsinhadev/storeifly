import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { uploadToCloudinary } from "../../utils/cloudinary.js";
import { NODE_ENV } from "../../configs/server.config.js";

const uploadMultiple = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const files = (req.files as Express.Multer.File[]) || [];
    if (!files.length) {
      res.status(400).json({
        success: false,
        message: "No image file provided",
      });

      return;
    }

    const urls = await Promise.all(
      files.map((file) =>
        uploadToCloudinary(file.buffer, "storeifly", {
          mimetype: file.mimetype,
          filename: file.originalname,
        }).catch(
          () =>
            `data:${file!.mimetype};base64,${file!.buffer.toString("base64")}`,
        ),
      ),
    );

    res.json({ success: true, urls });
  } catch (error: unknown) {
    console.error(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to upload images",
    });
  }
};

export default uploadMultiple;
