import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { prisma } from "../../configs/prisma.js";

const updateMyStore = async (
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
        message: "Unauthorized: Please log in to create a store",
      });

      return;
    }

    const store = await prisma.stores.findFirst({
      where: { merchant_id: merchantId },
    });

    if (!store) {
      res.status(404).json({
        success: false,
        message: "Store not found",
      });

      return;
    }

    const {
      name,
      description,
      logo_url,
      banner_url,
      currency,
      shipping_fee,
      free_shipping_threshold,
      hero_style,
      accent_color,
    } = req.body;

    const VALID_HEROES = ["hero1", "hero2", "hero3", "hero4"];

    const updated = await prisma.stores.update({
      where: { id: store.id },
      data: {
        ...Object.fromEntries(
          Object.entries({
            name,
            description,
            logo_url,
            banner_url,
            currency,
          }).filter(([, v]) => v !== undefined),
        ),

        ...(shipping_fee !== undefined && {
          shipping_fee: Number(shipping_fee),
        }),

        ...(free_shipping_threshold !== undefined && {
          free_shipping_threshold: Number(free_shipping_threshold),
        }),

        ...(hero_style && VALID_HEROES.includes(hero_style) && { hero_style }),

        ...(accent_color !== undefined && {
          accent_color: String(accent_color).trim() || "#059669",
        }),
      },
    });

    res.json({
      success: true,
      message: "Store updated successfully",
      store: updated,
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to update your store",
    });
  }
};

export default updateMyStore;
