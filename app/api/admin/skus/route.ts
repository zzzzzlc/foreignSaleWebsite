import { prisma } from "../../../../lib/db";
import { requireAdmin } from "../../../../lib/auth";
import { error, json, readJson } from "../../../../lib/http";
import { ProductStatus, SkuStatus } from "@prisma/client";

export const runtime = "nodejs";

function normalizeImageUrls(value: unknown) {
  if (!Array.isArray(value)) return "[]";
  const urls = value.filter((v) => typeof v === "string" && v.trim().length > 0).map((v) => v.trim());
  return JSON.stringify(urls);
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const body = await readJson(req);
  const productId = typeof body?.productId === "string" ? body.productId.trim() : "";
  const skuCode = typeof body?.skuCode === "string" ? body.skuCode.trim() : "";
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const priceCents = Number(body?.priceCents);
  const currency = typeof body?.currency === "string" ? body.currency.trim().toUpperCase() : "USD";
  const status = typeof body?.status === "string" && body.status in SkuStatus ? body.status : "DRAFT";
  const imageUrlsJson = normalizeImageUrls(body?.imageUrls);

  if (!productId || !skuCode || !name) return error(400, "productId, skuCode, name are required");
  if (!Number.isInteger(priceCents) || priceCents < 0) return error(400, "priceCents must be an integer >= 0");

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true, status: true } });
  if (!product) return error(404, "product not found");
  if (product.status !== ProductStatus.ACTIVE && status === "ACTIVE") {
    return error(409, "cannot activate SKU under a non-active product");
  }

  try {
    const sku = await prisma.sku.create({
      data: {
        productId,
        skuCode,
        name,
        priceCents,
        currency,
        status,
        imageUrlsJson,
        inventoryItem: { create: { onHand: 0, reserved: 0 } },
      },
      include: { inventoryItem: true },
    });
    return json({ sku }, { status: 201 });
  } catch (e) {
    console.error(e);
    return error(409, "could not create sku (skuCode may already exist)");
  }
}

