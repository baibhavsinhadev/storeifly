import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { ensureCloudinaryURL } from "../../utils/cloudinary.js";
import generateOnModelImage from "../../utils/generateOnModelImage.js";
import { NODE_ENV } from "../../configs/server.config.js";

const aiOnModel = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const {
      productImageURL,
      modelImageURL,
      garmentType,
      pose,
      background,
      customPrompt,
      preference,
      targetPublicId,
    } = req.body;

    if (!productImageURL) {
      res.status(400).json({
        success: false,
        message: "productImageURL is required",
      });

      return;
    }

    const defaultModel =
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";

    const [modelURL, productURL] = await Promise.all([
      ensureCloudinaryURL(modelImageURL || defaultModel, "storeifly/models"),
      ensureCloudinaryURL(productImageURL, "storeifly/products"),
    ]);

    const prompt = customPrompt?.trim()
      ? customPrompt.includes("[1]") && customPrompt.includes("[2]")
        ? customPrompt.trim()
        : `Dress person in [1] in garment from [2], ${customPrompt.trim()}, photorealistic`
      : `Dress person in [1] in ${garmentType || "garment"} from [2], pose ${pose || "confident standing position"}, background ${background || "clean white"} photorealistic`;

    const result = await generateOnModelImage({
      prompt,
      modelImageURL: modelURL,
      productImageURL: productURL,
      targetPublicId,
      preference,
    });

    res.json({
      success: true,
      url: result.secureURL,
      publicId: result.publicId,
      model: result.model,
      prompt,
      modelURL,
      productURL,
      limits: result.limits,
    });
  } catch (error: unknown) {
    console.error(error instanceof Error ? error.message : error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to generate on-model catalog photo",
    });
  }
};

export default aiOnModel;
