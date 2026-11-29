import { Response } from "express";
import { AuthenticatedRequest } from "../../interface/AuthUser.js";
import { prisma } from "../../configs/prisma.js";
import { NODE_ENV } from "../../configs/server.config.js";
import { updateNeonUserRole } from "../../services/neonUser.js";
import generateSlug from "../../utils/generateSlug.js";

const createStore = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const merchantId = req.user?.id;
    if (!merchantId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized: Please log in to create a store",
      });

      return;
    }

    // Platform Admin accounts cannot create stores or become merchants
    if (req.user?.role === "admin") {
      res.status(403).json({
        success: false,
        message:
          "Forbidden: Platform admin accounts cannot create stores or become merchants",
      });

      return;
    }

    // Check if merchant already has a store
    const existingStore = await prisma.stores.findFirst({
      where: { merchant_id: merchantId },
    });

    if (existingStore) {
      res.status(400).json({
        success: false,
        message: "You already have an existing store",
        store: existingStore,
      });

      return;
    }

    const {
      name,
      slug,
      description,
      logo_url,
      banner_url,
      currency = "USD",
      shipping_fee = 0,
      free_shipping_threshold = 0,
      hero_style = "hero1",
      accent_color = "#059669",
    } = req.body;

    if (!name) {
      res.status(400).json({
        success: false,
        message: "Store name is required",
      });

      return;
    }

    const finalSlug = generateSlug(slug || name).replace(/--+/g, "-");

    // Check if slug is taken
    const slugCheck = await prisma.stores.findUnique({
      where: { slug: finalSlug },
      select: { id: true },
    });

    if (slugCheck) {
      res.status(400).json({
        success: false,
        message: "Store URL slug is already taken. Please choose another",
      });

      return;
    }

    const newStore = await prisma.stores.create({
      data: {
        merchant_id: merchantId,
        name: name.trim(),
        slug: finalSlug,
        description: description || "",
        logo_url: logo_url || "",
        banner_url: banner_url || "",
        currency,
        status: "active",
        shipping_fee: Number(shipping_fee) || 0,
        free_shipping_threshold: Number(free_shipping_threshold) || 0,
        hero_style: ["hero1", "hero2", "hero3", "hero4"].includes(hero_style)
          ? hero_style
          : "hero1",
        accent_color: accent_color.trim() || "#059669",
      },
    });

    // Updae user role to merchant
    await updateNeonUserRole(merchantId, "merchant");

    res.status(201).json({
      success: true,
      message: "Store created successfully",
      store: newStore,
    });
  } catch (error: unknown) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Failed to create store",
    });
  }
};

export default createStore;
