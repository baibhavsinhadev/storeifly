import { createRemoteJWKSet, jwtVerify } from "jose";
import { AuthenticatedRequest, AuthUser } from "../interface/AuthUser.js";
import { findNeonUser } from "../services/neonUser.js";
import { prisma } from "../configs/prisma.js";
import { NextFunction, Response } from "express";

const NEON_AUTH_JWKS_URL = process.env.NEON_AUTH_JWKS_URL;
if (!NEON_AUTH_JWKS_URL) {
  throw new Error("NEON_AUTH_JWKS_URL is not given");
}

const NEON_AUTH_BASE_URL = process.env.NEON_AUTH_BASE_URL;
if (!NEON_AUTH_BASE_URL) {
  throw new Error("NEON_AUTH_BASE_URL is not given");
}

let neonJWKS: ReturnType<typeof createRemoteJWKSet> | null = null;
let neonIssuer = "";

try {
  if (NEON_AUTH_JWKS_URL) {
    neonJWKS = createRemoteJWKSet(new URL(NEON_AUTH_JWKS_URL));
  }

  if (NEON_AUTH_BASE_URL) {
    neonIssuer = new URL(NEON_AUTH_BASE_URL).origin;
  }
} catch (error) {
  console.warn("Neon Auth JWKS initialization warning: ", error);
}

// Verifies authentication token using Neon Auth JWKS (jose jwtVerify)
export const verifyAuthToken = async (
  token: string,
): Promise<AuthUser | null> => {
  if (!token || !neonJWKS || !neonIssuer) return null;

  try {
    const { payload } = await jwtVerify(token, neonJWKS, {
      issuer: neonIssuer,
    });

    if (!payload || (!payload.sub && !payload.email)) {
      return null;
    }

    const userEmail = String(payload.email || "").toLowerCase();
    const userId = String(payload.sub || payload.id || "");

    const user = await findNeonUser({
      ...(userId ? { id: userId } : {}),
      ...(userEmail ? { email: userEmail } : {}),
    });

    const effectiveId = user?.id || userId;
    const effectiveEmail = user?.email || userEmail;

    const effectiveName =
      user?.name || String(payload.name || userEmail.split("@")[0]);

    const store = await prisma.stores.findFirst({
      where: { merchant_id: effectiveId },
    });

    let role: "admin" | "merchant" | "customer" = "customer";

    if (user?.role === "admin" || payload.role === "admin") {
      role = "admin";
    } else if (
      store ||
      user?.role === "merchant" ||
      payload.role === "merchant"
    ) {
      role = "merchant";
    }

    return {
      id: effectiveId,
      name: effectiveName,
      email: effectiveEmail,
      role,
      store_id: role === "admin" ? null : store?.id || null,
    };
  } catch (error) {
    return null;
  }
};

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Unauthorized: No Token Provided",
    });

    return;
  }

  const token = authHeader.split(" ")[1];
  const user = await verifyAuthToken(token);

  if (!user) {
    res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid or expired token",
    });

    return;
  }

  req.user = user;
  next();
};

export const optionalAuth = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    const user = await verifyAuthToken(token);

    if (user) {
      req.user = user;
    }
  }

  next();
};

export const requireRole = (
  roles: Array<"admin" | "merchant" | "customer">,
) => {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res
        .status(403)
        .json({ success: false, message: "Forbidden: Access Denied" });

      return;
    }

    next();
  };
};
