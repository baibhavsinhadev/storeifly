import { prisma } from "../configs/prisma.js";

const findStore = (where: { slug?: string; id?: number }) =>
  prisma.stores.findUnique({ where: where as any });

export default findStore;
