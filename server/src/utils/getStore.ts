import { prisma } from "../configs/prisma.js";

const getStore = (merchantId: string) =>
  prisma.stores.findFirst({
    where: { merchant_id: merchantId },
  });

export default getStore;
