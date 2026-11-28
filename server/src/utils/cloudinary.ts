import cloudinary from "../configs/cloudinary.js";

export const optimizeDeliveryURL = (url: string): string => {
  if (!url || typeof url !== "string" || url.includes(".svg")) return url;

  return url.replace(
    /\/image\/upload\/(?!f_auto,q_auto\/)/,
    "/image/upload.f_auto,q_auto/",
  );
};

export function applyCloudinaryTransform(
  url: string,
  action: "recolor" | "bg-removal",
  options: { prompt?: string; toColor?: string; multiple?: boolean } = {},
): string {
  const transform =
    action === "bg-removal"
      ? "e_background_removal,f_auto,q_auto"
      : `e_gen_recolor:prompt_${encodeURIComponent(options.prompt || "object")};to-color_${(options.toColor || "red").replace("#", "")}${options.multiple ? ";multiple_true" : ";multiple_false"},f_auto,q_auto`;

  return url.replace("/image/upload/", `/image/upload/${transform}/`);
}

export const uploadToCloudinary = async (
  fileBuffer: Buffer,
  folder: string = "storeifly",
  options: { mimetype?: string; filename?: string } = {},
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const isSVG =
      options.mimetype === "image/svg+xml" ||
      options.filename?.endsWith(".svg");

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        ...(isSVG ? { format: "svg" } : {}),
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Upload failed"));
        } else {
          resolve(
            isSVG ? result.secure_url : optimizeDeliveryURL(result.secure_url),
          );
        }
      },
    );

    uploadStream.end(fileBuffer);
  });
};

export const ensureCloudinaryURL = async (
  url: string,
  folder = "storeifly/tryon",
): Promise<string> => {
  const cloudName = cloudinary.config().cloud_name;
  if (cloudName && url.includes(`res.cloudinary.com/${cloudName}/`)) {
    return url;
  }

  const res = await cloudinary.uploader
    .upload(url, {
      folder,
      resource_type: "video",
    })
    .catch(() => null);

  return res?.secure_url || url;
};
