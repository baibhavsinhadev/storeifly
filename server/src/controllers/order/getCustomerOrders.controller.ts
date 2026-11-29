import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import findStore from "../../utils/findStore.js";
import { prisma } from "../../configs/prisma.js";

const getCustomerOrders = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { id: userId, email: userEmail } = req.user!;
    const { storeSlug, storeId } = req.query!;

    const targetStore = storeSlug
      ? await findStore({ slug: String(storeSlug) })
      : storeId
        ? await findStore({ id: Number(storeId) })
        : null;

    const whereClause: any = {
      OR: [
        { customer_id: userId },
        ...(userEmail
          ? [
              {
                customer_email: {
                  equals: userEmail,
                  node: "insensitive" as const,
                },
              },
            ]
          : []),
      ],
    };

    if (targetStore) {
      whereClause.store_id = targetStore.id;
    }

    const rawOrders = await prisma.orders.findMany({
      where: whereClause,
      include: {
        stores: { select: { name: true, slug: true, currency: true } },
      },
      orderBy: { created_at: "desc" },
    });

    const orders = rawOrders.map(({ stores, ...rest }) => ({
      ...rest,
      store_name: stores?.name || null,
      store_slug: stores?.slug || null,
      store_currency: stores?.currency || "USD",
    }));

    res.json({ success: true, orders });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to fetch orders",
    });
  }
};

export default getCustomerOrders;
