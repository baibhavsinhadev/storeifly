import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { prisma } from "../../configs/prisma.js";
import getStore from "../../utils/getStore.js";

const updateProduct = async (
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

    const existingProduct = await prisma.products.findFirst({
      where: { id: productId, store_id: store.id },
    });

    if (!existingProduct) {
      res.status(404).json({ success: false, message: "Product not found" });
      return;
    }

    const {
      name,
      description,
      price,
      compare_at_price,
      sku,
      stock,
      category_id,
      images,
      variants,
      status,
    } = req.body;

    const data: Record<string, any> = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        res.status(400).json({
          success: false,
          message: "Product name cannot be empty",
        });

        return;
      }

      data.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid product description",
        });

        return;
      }

      data.description = description;
    }

    if (price !== undefined) {
      const parsedPrice = Number(price);

      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        res.status(400).json({
          success: false,
          message: "Invalid product price",
        });

        return;
      }

      data.price = parsedPrice;
    }

    if (compare_at_price !== undefined) {
      if (compare_at_price === null || compare_at_price === "") {
        data.compare_at_price = null;
      } else {
        const parsedComparePrice = Number(compare_at_price);

        if (!Number.isFinite(parsedComparePrice) || parsedComparePrice < 0) {
          res.status(400).json({
            success: false,
            message: "Invalid compare at price",
          });

          return;
        }

        data.compare_at_price = parsedComparePrice;
      }
    }

    if (sku !== undefined) {
      if (typeof sku !== "string") {
        res.status(400).json({ success: false, message: "Invalid SKU" });
        return;
      }

      data.sku = sku.trim() || null;
    }

    if (stock !== undefined) {
      const parsedStock = Number(stock);

      if (!Number.isSafeInteger(parsedStock) || parsedStock < 0) {
        res.status(400).json({
          success: false,
          message: "Invalid stock quantity",
        });

        return;
      }

      data.stock = parsedStock;
    }

    if (category_id !== undefined) {
      if (category_id === null || category_id === "") {
        data.category_id = null;
      } else {
        const parsedCategoryId = Number(category_id);

        if (!Number.isSafeInteger(parsedCategoryId) || parsedCategoryId <= 0) {
          res.status(400).json({
            success: false,
            message: "Invalid category ID",
          });

          return;
        }

        const category = await prisma.categories.findFirst({
          where: { id: parsedCategoryId, store_id: store.id },
        });

        if (!category) {
          res.status(400).json({
            success: false,
            message: "Category not found in your store",
          });

          return;
        }

        data.category_id = parsedCategoryId;
      }
    }

    if (images !== undefined) {
      if (!Array.isArray(images)) {
        res.status(400).json({
          success: false,
          message: "Images must be an array",
        });

        return;
      }

      data.images = images;
    }

    if (variants !== undefined) {
      if (!Array.isArray(variants)) {
        res.status(400).json({
          success: false,
          message: "Variants must be an array",
        });

        return;
      }

      data.variants = variants;
    }

    if (status !== undefined) {
      const allowedStatuses = ["active", "draft", "archived"];

      if (!allowedStatuses.includes(status)) {
        res.status(400).json({
          success: false,
          message: "Invalid product status",
        });

        return;
      }

      data.status = status;
    }

    if (Object.keys(data).length === 0) {
      res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });

      return;
    }

    const updatedProduct = await prisma.products.update({
      where: { id: productId, store_id: store.id },
      data,
    });

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to update product",
    });
  }
};

export default updateProduct;
