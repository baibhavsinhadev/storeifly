import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { prisma } from "../../configs/prisma.js";

const getOrderReciept = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const ident = String(req.params.orderIdentifier);
    const parsedId = !isNaN(Number(ident)) ? Number(ident) : -1;

    const raw = await prisma.orders.findFirst({
      where: { OR: [{ order_number: ident }, { id: parsedId }] },
      include: {
        stores: {
          select: {
            name: true,
            slug: true,
            currency: true,
            logo_url: true,
            accent_color: true,
          },
        },
      },
    });

    if (!raw) {
      res.status(400).json({ success: false, message: "Order not found" });
      return;
    }

    const { stores, ...rest } = raw;

    res.json({
      success: true,
      order: {
        ...rest,
        store_name: stores?.name || null,
        store_slug: stores?.slug || null,
        store_currency: stores?.currency || "USD",
        store_logo: stores?.logo_url || null,
        store_accent_color: stores?.accent_color || null,
      },
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to fetch order receipt",
    });
  }
};

export default getOrderReciept;
