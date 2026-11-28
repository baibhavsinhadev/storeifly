import { Response } from "express";

import { prisma } from "../../configs/prisma.js";
import { NODE_ENV } from "../../configs/server.config.js";

import { AuthenticatedRequest } from "../../interface/AuthUser.js";

import getStore from "../../utils/getStore.js";
import generateSlug from "../../utils/generateSlug.js";

const createCategory = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId || typeof userId !== "string") {
      res.status(401).json({
        success: false,
        message: "Unauthorized: Invalid user ID",
      });
      return;
    }

    const { name } = req.body ?? {};
    if (typeof name !== "string" || !name.trim()) {
      res.status(400).json({
        success: false,
        message: "Category name is required",
      });
      return;
    }

    const categoryName = name.trim();
    if (categoryName.length > 50) {
      res.status(400).json({
        success: false,
        message: "Category name cannot exceed 50 characters",
      });

      return;
    }

    const slug = generateSlug(categoryName);
    if (!slug) {
      res.status(400).json({
        success: false,
        message: "Invalid category name",
      });

      return;
    }

    const store = await getStore(userId);
    if (!store || !store.id) {
      res.status(404).json({
        success: false,
        message: "Store not found",
      });

      return;
    }

    const category = await prisma.categories.create({
      data: {
        store_id: store.id,
        name: categoryName,
        slug,
      },
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error: unknown) {
    console.error("createCategory Error:", error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to create category",
    });
  }
};

export default createCategory;
