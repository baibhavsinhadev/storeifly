import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { prisma } from "../../configs/prisma.js";
import getStore from "../../utils/getStore.js";

const createProduct = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const store = await getStore(req.user.id);
    if (!store) {
      res.status(404).json({
        success: false,
        message: "You must create a store before adding products",
      });

      return;
    }

    const {
      name,
      description,
      price,
      compare_at_price,
      sku,
      stock = 0,
      category_id,
      images = [],
      variants = [],
      status = "active",
    } = req.body;

    if (!name || price === undefined) {
      res.status(400).json({
        success: false,
        message: "Product name and price are required",
      });

      return;
    }

    const product = await prisma.products.create({
      data: {
        store_id: store.id,
        category_id: category_id ? Number(category_id) : null,
        name: name.trim(),
        description: description || "",
        price: Number(price),
        compare_at_price: compare_at_price ? Number(compare_at_price) : null,
        sku: sku?.trim() || null,
        stock: Number(stock) || 0,
        images: Array.isArray(images) ? images : [],
        variants: Array.isArray(variants) ? variants : [],
        status: status || "active",
      },
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to create product",
    });
  }
};

export default createProduct;
