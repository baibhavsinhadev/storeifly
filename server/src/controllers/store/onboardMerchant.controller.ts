import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { updateNeonUserRole } from "../../services/neonUser.js";
import { prisma } from "../../configs/prisma.js";

const onboardMerchant = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });

      return;
    }

    // Platform Admin accounts cannot become merchants
    if (req.user?.role === "admin") {
      res.status(403).json({
        success: false,
        message: "Forbidden: Platform admin accounts cannot become merchants",
      });

      return;
    }

    await updateNeonUserRole(userId, "merchant");

    const store = await prisma.stores.findFirst({
      where: { merchant_id: userId },
    });

    res.json({
      success: true,
      role: "merchant",
      store: store || null,
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to onboard merchant",
    });
  }
};

export default onboardMerchant;
