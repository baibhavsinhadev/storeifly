import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { prisma } from "../../configs/prisma.js";
import getStore from "../../utils/getStore.js";

const deleteProduct = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const productId = Number(req.params.id);
    if (!Number.isSafeInteger(productId) || productId <= 0) {
      res.status(400).json({ success: false, message: "Invalid product ID" });
      return;
    }

    const store = await getStore(req.user.id);
    if (!store) {
      res.status(404).json({ success: false, message: "Store not found" });
      return;
    }

    const product = await prisma.products.findFirst({
      where: { id: productId, store_id: store.id },
      select: { id: true },
    });

    if (!product) {
      res.status(404).json({ success: false, message: "Product not found" });
      return;
    }

    await prisma.products.delete({
      where: { id: product.id },
    });

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to delete product",
    });
  }
};

export default deleteProduct;
