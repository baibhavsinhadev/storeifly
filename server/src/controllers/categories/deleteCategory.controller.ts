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
    const store = await getStore(req.user!.id);
    if (!store) {
      res.status(404).json({ success: true, message: "Store not found" });
      return;
    }

    await prisma.categories.deleteMany({
      where: { id: Number(req.params.id), store_id: store.id },
    });

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error: any) {
    console.log("deleteCategory Error: ", error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development"
          ? error?.message
          : "Failed to delete category",
    });
  }
};

export default deleteCategory;
