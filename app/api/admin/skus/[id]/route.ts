import { prisma } from "../../../../../lib/db";
import { requireAdmin } from "../../../../../lib/auth";
import { error, json, readJson } from "../../../../../lib/http";
import { SkuStatus } from "@prisma/client";

export const runtime = "nodejs";

function normalizeImageUrlsJson(value: unknown) {
  if (value === null) return "[]";
  if (!Array.isArray(value)) return null;
  const urls = value.filter((v) => typeof v === "string" && v.trim().length > 0).map((v) => v.trim());
  return JSON.stringify(urls);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const { id } = await params;
  const body = await readJson(req);
  if (!body) return error(400, "invalid JSON body");

  const data: Record<string, unknown> = {};
  if (typeof body.skuCode === "string") data.skuCode = body.skuCode.trim();
  if (typeof body.name === "string") data.name = body.name.trim();
  if (typeof body.currency === "string") data.currency = body.currency.trim().toUpperCase();
  if (typeof body.priceCents !== "undefined") {
    const priceCents = Number(body.priceCents);
    if (!Number.isInteger(priceCents) || priceCents < 0) return error(400, "priceCents must be an integer >= 0");
    data.priceCents = priceCents;
  }
  if (typeof body.status === "string" && body.status in SkuStatus) data.status = body.status;

  const imageUrlsJson = normalizeImageUrlsJson(body.imageUrls);
  if (imageUrlsJson !== null) data.imageUrlsJson = imageUrlsJson;

  try {
    const sku = await prisma.sku.update({ where: { id }, data, include: { inventoryItem: true } });
    return json({ sku });
  } catch (e) {
    console.error(e);
    return error(404, "sku not found or update conflict");
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const { id } = await params;
  try {
    await prisma.sku.delete({ where: { id } });
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return error(404, "sku not found (or has related order items)");
  }
}

