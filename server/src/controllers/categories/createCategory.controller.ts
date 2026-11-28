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
    const store = await getStore(req.user!.id);
    if (!store) {
      res.status(404).json({ success: true, message: "Store not found" });
      return;
    }

    const { name } = req.body;
    if (!name?.trim()) {
      res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const category = await prisma.categories.create({
      data: {
        store_id: store.id,
        name: name.trim(),
        slug: generateSlug(name),
      },
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error: any) {
    console.log("createCategory Error: ", error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development"
          ? error?.message
          : "Failed to create category",
    });
  }
};

export default createCategory;
