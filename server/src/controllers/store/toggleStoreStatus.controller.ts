import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { prisma } from "../../configs/prisma.js";

const toggleStoreStatus = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { storeId } = req.params;

    const store = await prisma.stores.findUnique({
      where: { id: Number(storeId) },
    });

    if (!store) {
      res.status(404).json({ success: false, message: "Store not found" });
      return;
    }

    const newStatus = store.status === "active" ? "suspended" : "active";

    const updated = await prisma.stores.update({
      where: { id: Number(storeId) },
      data: { status: newStatus },
    });

    res.json({
      success: true,
      message: `Store has been ${newStatus === "active" ? "activated" : "suspended"}`,
      store: updated,
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to toggle store status",
    });
  }
};

export default toggleStoreStatus;
