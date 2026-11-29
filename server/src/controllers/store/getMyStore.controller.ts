import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { prisma } from "../../configs/prisma.js";

const getMyStore = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    if (req.user?.role === "admin") {
      res.status(403).json({
        success: false,
        message: "Forbidden: Platform admins don't manage merchant stores",
      });

      return;
    }

    const merchantId = req.user?.id;
    if (!merchantId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized: Please log in to manage your store",
      });

      return;
    }

    const store = await prisma.stores.findFirst({
      where: { merchant_id: merchantId },
    });

    res.json({
      success: true,
      store: store || null,
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to get your store",
    });
  }
};

export default getMyStore;
