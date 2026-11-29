import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { prisma } from "../../configs/prisma.js";
import {
  countNeonMerchants,
  findNeonUsersByIds,
} from "../../services/neonUser.js";

const getPlatformAnalytics = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const [
      totalStores,
      activeStores,
      suspendedStores,
      totalMerchants,
      totalOrders,
      paidAgg,
      storeWithStats,
    ] = await Promise.all([
      prisma.stores.count(),
      prisma.stores.count({ where: { status: "active" } }),
      prisma.stores.count({ where: { status: "suspended" } }),

      countNeonMerchants(),

      prisma.orders.count(),
      prisma.orders.aggregate({
        where: { payment_status: "paid" },
        _sum: { total: true },
      }),

      prisma.stores.findMany({
        include: {
          orders: {
            where: { payment_status: "paid" },
            select: { total: true },
          },

          _count: { select: { orders: true } },
        },
      }),
    ]);

    const merchantIds = storeWithStats
      .map((store) => store.merchant_id)
      .filter(Boolean) as string[];

    const userMap = await findNeonUsersByIds(merchantIds);

    const topStores = storeWithStats
      .map((store) => ({
        id: store.id,
        name: store.name,
        slug: store.slug,
        status: store.status,

        merchant_name:
          (store.merchant_id && userMap[store.merchant_id]?.name) || "Unknown",

        order_count: store._count.orders,

        revenue: store.orders.reduce(
          (sum, order) => sum + Number(order.total),
          0,
        ),
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    res.json({
      success: true,
      analytics: {
        totalStores,
        activeStores,
        suspendedStores,
        totalMerchants,
        totalOrders,
        totalRevenue: Number(paidAgg._sum.total) || 0,
        topStores,
      },
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to fetch platform analytics",
    });
  }
};

export default getPlatformAnalytics;
