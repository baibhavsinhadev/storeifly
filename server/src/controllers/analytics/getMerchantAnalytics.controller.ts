import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { prisma } from "../../configs/prisma.js";
import getStore from "../../utils/getStore.js";

const getMerchantAnalytics = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const store = await getStore(req.user!.id);
    if (!store) {
      res.status(404).json({ success: false, message: "Store not found" });
      return;
    }

    const sid = store.id;

    const [
      totalOrders,
      paidAgg,
      pendingOrders,
      deliveredOrders,
      totalProducts,
      lowStockCount,
      recentOrders,
    ] = await Promise.all([
      prisma.orders.count({ where: { store_id: sid } }),

      prisma.orders.aggregate({
        where: { store_id: sid, payment_status: "paid" },
        _sum: { total: true },
        _avg: { total: true },
      }),

      prisma.orders.count({ where: { store_id: sid, order_status: "placed" } }),

      prisma.orders.count({
        where: { store_id: sid, order_status: "delivered" },
      }),

      prisma.products.count({ where: { store_id: sid } }),
      prisma.products.count({ where: { store_id: sid, stock: { lte: 5 } } }),

      prisma.orders.findMany({
        where: { store_id: sid },
        orderBy: { created_at: "desc" },
        take: 5,
        select: {
          id: true,
          order_number: true,
          customer_name: true,
          customer_email: true,
          total: true,
          order_status: true,
          payment_status: true,
          created_at: true,
        },
      }),
    ]);

    const totalRevenue = Number(paidAgg._sum.total) || 0;
    const avgOrderValue = Number(paidAgg._avg.total) || 0;

    res.json({
      success: true,
      analytics: {
        totalRevenue,
        totalOrders,
        avgOrderValue,
        pendingOrders,
        deliveredOrders,
        totalProducts,
        lowStockCount,
        recentOrders,
      },
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to fetch merchant analytics",
    });
  }
};

export default getMerchantAnalytics;
