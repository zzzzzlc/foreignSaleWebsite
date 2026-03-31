import { prisma } from "../../../../../lib/db";
import { requireAdmin } from "../../../../../lib/auth";
import { error, json, readJson } from "../../../../../lib/http";
import { inboundSku, InventoryError } from "../../../../../lib/inventory";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const body = await readJson(req);
  const skuId = typeof body?.skuId === "string" ? body.skuId.trim() : "";
  const qty = Number(body?.qty);
  const note = typeof body?.note === "string" ? body.note.trim() : undefined;

  if (!skuId) return error(400, "skuId is required");
  if (!Number.isInteger(qty) || qty <= 0) return error(400, "qty must be a positive integer");

  try {
    const inv = await prisma.$transaction(async (tx) => inboundSku(tx, { skuId, qty, note }));
    return json({ inventory: inv });
  } catch (e) {
    if (e instanceof InventoryError) return error(e.status, e.message);
    console.error(e);
    return error(500, "internal error");
  }
}

