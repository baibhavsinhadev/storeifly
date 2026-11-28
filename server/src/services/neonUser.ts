import { prisma } from "../configs/prisma.js";
import { NeonUserRecord } from "../interface/NeonUserRecord.js";
import { Filter } from "../types/filter.js";

export const findNeonUser = async (
  filter: Filter,
): Promise<NeonUserRecord | null> => {
  try {
    if (filter.id) {
      const rows = await prisma.$queryRaw<NeonUserRecord[]>`
        SELECT id, name, email, role, "createdAt" as "createdAt"
        FROM neon_auth.user
        WHERE id = ${filter.id}::uuid
        LIMIT 1
      `;

      return rows[0] || null;
    }

    if (filter.email) {
      const rows = await prisma.$queryRaw<NeonUserRecord[]>`
        SELECT id, name, email, role, "createdAt" as "createdAt"
        FROM neon_auth.user
        WHERE LOWER(email) = ${filter.email.trim().toLowerCase()}
        LIMIT 1
      `;

      return rows[0] || null;
    }
  } catch (error) {
    console.log(error);
  }

  return null;
};
