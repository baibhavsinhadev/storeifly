import { neon } from "@neondatabase/serverless";
import getPositiveInteger from "../utils/getPositiveInteger.js";
import Env from "../types/env.js";

const CORS_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: CORS_HEADERS,
  });

export default {
  async fetch(request: Request, env?: Env): Promise<Response> {
    const { method, url } = request;

    if (method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: CORS_HEADERS,
      });
    }

    if (method !== "GET" && method !== "HEAD") {
      return json({ success: false, message: "Method not allowed" }, 405);
    }

    const databaseURL = env?.DATABASE_URL || process.env.DATABASE_URL;

    if (!databaseURL) {
      return json(
        {
          success: false,
          message: "DATABASE_URL is not configured",
        },
        500,
      );
    }

    const sql = neon(databaseURL);

    const { pathname, searchParams } = new URL(url);

    const path = pathname.replace(/^\/api/, "").replace(/\/+$/, "") || "/";

    try {
      // Health Check
      if (path === "/" || path === "/health") {
        return json({
          success: true,
          service: "Storeifly Neon Public API",
          timestamp: new Date().toISOString(),
        });
      }

      // Featured Stores
      if (path === "/stores/public/featured" || path === "/stores/featured") {
        const stores = await sql`
          SELECT
            id,
            name,
            slug,
            logo_url,
            banner_url,
            description,
            currency,
            created_at
          FROM stores
          WHERE status = 'active'
          ORDER BY created_at DESC
          LIMIT 12
        `;

        return json({ success: true, stores });
      }

      // Store By Slug
      const storeSlugMatch = path.match(/^\/stores\/slug\/([^/]+)$/);

      if (storeSlugMatch) {
        const slug = decodeURIComponent(storeSlugMatch[1]);

        const [store] = await sql`
          SELECT
            id,
            merchant_id,
            name,
            slug,
            logo_url,
            banner_url,
            description,
            currency,
            status,
            shipping_fee,
            free_shipping_threshold,
            hero_style,
            accent_color,
            created_at
          FROM stores
          WHERE slug = ${slug}
          LIMIT 1
        `;

        if (!store) {
          return json({ success: false, message: "Store not found" }, 404);
        }

        if (store.status !== "active") {
          return json(
            {
              success: false,
              message: "This store is currently unavailable",
            },
            403,
          );
        }

        return json({ success: true, store });
      }

      // Product By ID
      const productMatch = path.match(/^\/products\/(\d+)$/);

      if (productMatch) {
        const productId = Number(productMatch[1]);

        if (!Number.isSafeInteger(productId) || productId <= 0) {
          return json({ success: false, message: "Invalid product ID" }, 400);
        }

        const [product] = await sql`
          SELECT
            p.id,
            p.store_id,
            p.category_id,
            p.name,
            p.description,
            p.price,
            p.compare_at_price,
            p.sku,
            p.stock,
            p.images,
            p.variants,
            p.status,
            p.created_at,
            c.name AS category_name,
            c.slug AS category_slug,
            s.name AS store_name,
            s.slug AS store_slug,
            s.status AS store_status
          FROM products p
          LEFT JOIN categories c
            ON p.category_id = c.id
          INNER JOIN stores s
            ON p.store_id = s.id
          WHERE p.id = ${productId}
            AND p.status = 'active'
            AND s.status = 'active'
          LIMIT 1
        `;

        if (!product) {
          return json({ success: false, message: "Product not found" }, 404);
        }

        return json({ success: true, product });
      }

      // Product List
      if (path === "/products") {
        const storeSlug = searchParams.get("storeSlug");
        const storeIdParam = searchParams.get("storeId");
        const categoryIdParam = searchParams.get("categoryId");
        const status = searchParams.get("status") || "active";
        const search = searchParams.get("search")?.trim() || null;

        const page = getPositiveInteger(searchParams.get("page"), 1);

        const limit = getPositiveInteger(searchParams.get("limit"), 20);

        if (page === null || limit === null || limit > 100) {
          return json(
            { success: false, message: "Invalid pagination parameters" },
            400,
          );
        }

        if (status !== "active") {
          return json(
            { success: false, message: "Invalid product status" },
            400,
          );
        }

        const offset = (page - 1) * limit;

        if (!Number.isSafeInteger(offset)) {
          return json(
            { success: false, message: "Invalid pagination parameters" },
            400,
          );
        }

        let targetStoreId: number | null = null;

        if (storeSlug) {
          const [store] = await sql`
            SELECT id
            FROM stores
            WHERE slug = ${storeSlug}
              AND status = 'active'
            LIMIT 1
          `;

          if (!store) {
            return json({ success: false, message: "Store not found" }, 404);
          }

          targetStoreId = Number(store.id);
        } else if (storeIdParam) {
          targetStoreId = Number(storeIdParam);

          if (!Number.isSafeInteger(targetStoreId) || targetStoreId <= 0) {
            return json({ success: false, message: "Invalid store ID" }, 400);
          }
        }

        if (!targetStoreId) {
          return json(
            {
              success: false,
              message: "storeId or storeSlug is required",
            },
            400,
          );
        }

        const categoryId = categoryIdParam ? Number(categoryIdParam) : null;

        if (
          categoryId !== null &&
          (!Number.isSafeInteger(categoryId) || categoryId <= 0)
        ) {
          return json({ success: false, message: "Invalid category ID" }, 400);
        }

        const [store] = await sql`
          SELECT id
          FROM stores
          WHERE id = ${targetStoreId}
            AND status = 'active'
          LIMIT 1
        `;

        if (!store) {
          return json({ success: false, message: "Store not found" }, 404);
        }

        const products = await sql`
          SELECT
            p.id,
            p.store_id,
            p.category_id,
            p.name,
            p.description,
            p.price,
            p.compare_at_price,
            p.sku,
            p.stock,
            p.images,
            p.variants,
            p.status,
            p.created_at,
            c.name AS category_name,
            c.slug AS category_slug
          FROM products p
          LEFT JOIN categories c
            ON p.category_id = c.id
          WHERE p.store_id = ${targetStoreId}
            AND p.status = 'active'
            AND (
              ${categoryId}::integer IS NULL
              OR p.category_id = ${categoryId}
            )
            AND (
              ${search}::text IS NULL
              OR (
                p.name ILIKE '%' || ${search} || '%'
                OR p.description ILIKE '%' || ${search} || '%'
                OR p.sku ILIKE '%' || ${search} || '%'
              )
            )
          ORDER BY p.created_at DESC
          LIMIT ${limit}
          OFFSET ${offset}
        `;

        return json({
          success: true,
          products,
          pagination: {
            page,
            limit,
            hasMore: products.length === limit,
          },
        });
      }

      return json(
        {
          success: false,
          message: "Route not found in Neon Public API",
        },
        404,
      );
    } catch (error: unknown) {
      console.error("Neon Public API Error:", error);

      return json(
        {
          success: false,
          message: "Internal Server Error",
        },
        500,
      );
    }
  },
};
