import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { prisma } from "../../configs/prisma.js";

const updateOrderStatus = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const merchantId = req.user?.id;
    if (!merchantId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const store = await prisma.stores.findFirst({
      where: { merchant_id: merchantId },
    });

    if (!store) {
      res.status(404).json({ success: false, message: "Store not found" });
      return;
    }

    const { id } = req.params;
    const { order_status, tracking_number, payment_status } = req.body;

    const existing = await prisma.orders.findFirst({
      where: { id: Number(id), store_id: store.id },
    });

    if (!existing) {
      res.status(404).json({ success: false, message: "Order not found" });
      return;
    }

    const updated = await prisma.orders.update({
      where: { id: Number(id) },
      data: {
        order_status: order_status || existing.order_status,

        tracking_number:
          tracking_number !== undefined
            ? tracking_number
            : existing.tracking_number,

        payment_status: payment_status || existing.payment_status,
      },
    });

    res.json({
      success: true,
      message: "Order updated successfully",
      order: updated,
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to update order status",
    });
  }
};

export default updateOrderStatus;
