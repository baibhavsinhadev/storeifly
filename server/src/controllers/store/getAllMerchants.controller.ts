import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { findNeonMerchants } from "../../services/neonUser.js";
import { prisma } from "../../configs/prisma.js";

const getAllMerchants = async (
  _req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const merchantsList = await findNeonMerchants();
    const stores = await prisma.stores.findMany({
      where: {
        merchant_id: { in: merchantsList.map((merchant) => merchant.id) },
      },
      select: {
        id: true,
        merchant_id: true,
        name: true,
        slug: true,
        status: true,
      },
    });

    const storeMap = new Map<string, (typeof stores)[0]>();
    for (const store of stores) {
      if (store.merchant_id) storeMap.set(store.merchant_id, store);
    }

    const merchants = merchantsList.map((merchant) => {
      const store = storeMap.get(merchant.id) ?? null;
      return {
        ...merchant,
        store_id: store?.id ?? null,
        store_name: store?.name ?? null,
        store_slug: store?.name ?? null,
        store_status: store?.name ?? null,
      };
    });

    res.json({
      success: false,
      merchants,
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to fetch merchants",
    });
  }
};

export default getAllMerchants;
