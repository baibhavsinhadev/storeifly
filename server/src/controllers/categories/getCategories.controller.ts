import { Response } from "express";

import { prisma } from "../../configs/prisma.js";
import { NODE_ENV } from "../../configs/server.config.js";

import { AuthenticatedRequest } from "../../interface/AuthUser.js";

const getCategories = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { storeId, storeSlug } = req.query;

    const hasStoreId = storeId !== undefined;
    const hasStoreSlug = storeSlug !== undefined;

    if (hasStoreId === hasStoreSlug) {
      res.status(400).json({
        success: false,
        message: "Provide exactly one of storeId or storeSlug",
      });

      return;
    }

    let targetStoreId: number;

    if (hasStoreSlug) {
      if (
        typeof storeSlug !== "string" ||
        !storeSlug.trim() ||
        storeSlug !== storeSlug.trim() ||
        storeSlug.length > 100 ||
        !/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(storeSlug)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid store slug",
        });

        return;
      }

      const store = await prisma.stores.findUnique({
        where: { slug: storeSlug },
        select: { id: true },
      });

      if (!store) {
        res.status(404).json({
          success: false,
          message: "Store not found",
        });

        return;
      }

      targetStoreId = store.id;
    } else {
      if (typeof storeId !== "string" || !/^[1-9]\d*$/.test(storeId)) {
        res.status(400).json({
          success: false,
          message: "Invalid store ID",
        });

        return;
      }

      const parsedStoreId = Number(storeId);
      if (!Number.isSafeInteger(parsedStoreId)) {
        res.status(400).json({
          success: false,
          message: "Invalid store ID",
        });

        return;
      }

      targetStoreId = parsedStoreId;

      const storeExists = await prisma.stores.findUnique({
        where: { id: targetStoreId },
        select: { id: true },
      });

      if (!storeExists) {
        res.status(404).json({
          success: false,
          message: "Store not found",
        });

        return;
      }
    }

    const list = await prisma.categories.findMany({
      where: { store_id: targetStoreId },
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: "asc" },
    });

    const categories = list.map(({ _count, ...rest }) => ({
      ...rest,
      product_count: _count.products,
    }));

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error: unknown) {
    console.error("getCategories Error:", error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to fetch categories",
    });
  }
};

export default getCategories;
