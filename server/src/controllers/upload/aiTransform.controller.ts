import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import cloudinary from "../../configs/cloudinary.js";
import { applyCloudinaryTransform } from "../../utils/cloudinary.js";

const aiTransform = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { imageUrl, action, prompt, toColor, multiple } = req.body;

    if (!imageUrl) {
      res.status(400).json({
        success: false,
        message: "Valid imageURL is required",
      });

      return;
    }

    let baseCloudinaryURL = imageUrl;
    const cloudName = cloudinary.config().cloud_name;

    // Ensure image is hosted on Cloudinary
    if (!cloudName || !imageUrl.includes(`res.cloudinary.com/${cloudName}/`)) {
      const uploadResult = await cloudinary.uploader.upload(imageUrl, {
        folder: "storeifly/products",
        resource_type: "image",
      });

      baseCloudinaryURL = uploadResult.secure_url;
    }

    const transformedURL = applyCloudinaryTransform(baseCloudinaryURL, action, {
      prompt,
      toColor,
      multiple: Boolean(multiple),
    });

    res.json({
      success: true,
      url: transformedURL,
      originalURL: imageUrl,
      action,
    });
  } catch (error: unknown) {
    console.error(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to transform image",
    });
  }
};

export default aiTransform;
