import { Response } from "express";

import { prisma } from "../../configs/prisma.js";
import { NODE_ENV } from "../../configs/server.config.js";

import { AuthenticatedRequest } from "../../interface/AuthUser.js";

import getStore from "../../utils/getStore.js";

const deleteCategory = async (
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

    const categoryId = req.params.id;
    if (typeof categoryId !== "string" || !/^[1-9]\d*$/.test(categoryId)) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });

      return;
    }

    const parsedCategoryId = Number(categoryId);
    if (!Number.isSafeInteger(parsedCategoryId)) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });

      return;
    }

    const store = await getStore(userId);
    if (!store?.id) {
      res.status(404).json({
        success: false,
        message: "Store not found",
      });

      return;
    }

    const category = await prisma.categories.findFirst({
      where: {
        id: parsedCategoryId,
        store_id: store.id,
      },
      select: {
        id: true,
      },
    });

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });

      return;
    }

    await prisma.categories.delete({
      where: {
        id: category.id,
      },
    });

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error: unknown) {
    console.error("deleteCategory Error:", error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to delete category",
    });
  }
};

export default deleteCategory;
