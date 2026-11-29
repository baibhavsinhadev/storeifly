import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { prisma } from "../../configs/prisma.js";
import { findNeonUsersByIds } from "../../services/neonUser.js";

const getAllStores = async (
  _req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const storesList = await prisma.stores.findMany({
      include: {
        _count: { select: { products: true, orders: true } },
        orders: { where: { payment_status: "paid" }, select: { total: true } },
      },
      orderBy: { created_at: "desc" },
    });

    const merchantIds = storesList
      .map((store) => store.merchant_id)
      .filter(Boolean) as string[];

    const userMap = await findNeonUsersByIds(merchantIds);

    const stores = storesList.map((store) => {
      const total_revenue = store.orders.reduce(
        (sum, order) => sum + Number(order.total),
        0,
      );

      const merchant = store.merchant_id ? userMap[store.merchant_id] : null;
      const { orders, _count, ...rest } = store;

      return {
        ...rest,
        merchant_name: merchant?.name || "Unknown",
        merchant_email: merchant?.email || "Unknown",
        product_count: _count.products,
        order_count: _count.orders,
        total_revenue,
      };
    });

    res.json({
      success: true,
      stores,
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to fetch stores",
    });
  }
};

export default getAllStores;
