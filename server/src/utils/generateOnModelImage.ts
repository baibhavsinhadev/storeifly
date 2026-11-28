import cloudinary from "../configs/cloudinary.js";

import { GenerateOnModelParams } from "../interface/GenerateOnModelParams.js";
import { GenerateOnModelResult } from "../interface/GenerateOnModelResult.js";
import { optimizeDeliveryURL } from "./cloudinary.js";

const generateOnModelImage = async (
  params: GenerateOnModelParams,
): Promise<GenerateOnModelResult> => {
  const { cloud_name, api_key, api_secret } = cloudinary.config();
  if (!cloud_name || !api_key || !api_secret) {
    throw new Error("Cloudinary instance credentials are not configured");
  }

  const targetPublicId =
    params.targetPublicId?.trim() || `tryOn/model_${Date.now()}`;

  const payload = {
    prompt: params.prompt,

    reference_images: [
      { source_type: "url", url: params.modelImageURL },
      { source_type: "url", url: params.productImageURL },
    ],

    model: {
      model: "auto",
      ...(params.preference ? { preference: params.preference } : {}),
    },

    target: { target_type: "managed_asset", public_id: targetPublicId },
  };

  const response = await fetch(
    `https://api.cloudinary.com/v2/generate/${cloud_name}/image_to_image`,
    {
      method: "POST",

      headers: {
        Authorization: `Basic ${Buffer.from(`${api_key}:${api_secret}`).toString("base64")}`,
        "Content-Type": "application/json",
      },

      body: JSON.stringify(payload),
    },
  );

  const data: any = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const err: any = new Error(
      data?.error?.message ||
        data?.message ||
        `Cloudinary API error (${response.status})`,
    );

    err.status = response.status;
    err.details = data?.error;
    throw err;
  }

  const asset = data?.data?.assets?.[0] || data?.data?.results?.assets?.[0];
  const rawURL =
    asset?.storage?.secure_url || asset?.secure_url || data?.secure_url;

  if (!rawURL) {
    throw new Error("No Image URL returned from Cloudinary generation");
  }

  return {
    secureURL: optimizeDeliveryURL(rawURL),
    publicId: asset?.storage?.public_id || targetPublicId,
    model: asset?.model,
    limits: data?.limits,
  };
};

export default generateOnModelImage;
