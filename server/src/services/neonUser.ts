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

export const updateNeonUserRole = async (
  userId: string,
  role: string,
): Promise<void> => {
  try {
    await prisma.$executeRaw`
      UPDATE neon_auth.user
      SET role = ${role}, "updatedAt" = NOW()
      WHERE id = ${userId}::uuid AND (role IS NULL OR role !== "admin")
    `;
  } catch (error) {
    console.log(error);
  }
};

export const findNeonUsersByIds = async (
  ids: string[],
): Promise<Record<string, NeonUserRecord>> => {
  if (!ids || ids.length === 0) return {};

  try {
    const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
    const rows = await prisma.$queryRaw<NeonUserRecord[]>`
      SELECT id, name, email, role, "createdAt" as "createdAt"
      FROM neon_auth.user
      WHERE id::text = ANY(${uniqueIds})
    `;

    const map: Record<string, NeonUserRecord> = {};
    for (const row of rows) {
      map[row.id] = row;
    }

    return map;
  } catch (error) {
    console.log(error);
    return {};
  }
};

export const findNeonMerchants = async (): Promise<NeonUserRecord[]> => {
  try {
    return await prisma.$queryRaw<NeonUserRecord[]>`
      SELECT id, name, email, role, "createdAt" as "createdAt"
      FROM neon_auth.user
      WHERE role = "merchant"
      ORDER BY "createdAt" DESC
    `;
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const countNeonMerchants = async (): Promise<number> => {
  try {
    const rows = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(*) as count
      FROM neon_auth.user
      WHERE role = "merchant"
    `;

    return Number(rows[0]?.count || 0);
  } catch (error) {
    console.log(error);
    return 0;
  }
};
