import { prisma } from "../../../../../lib/db";
import { requireAdmin } from "../../../../../lib/auth";
import { error, json, readJson } from "../../../../../lib/http";
import { adjustSku, InventoryError } from "../../../../../lib/inventory";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const body = await readJson(req);
  const skuId = typeof body?.skuId === "string" ? body.skuId.trim() : "";
  const mode = typeof body?.mode === "string" ? body.mode : "delta";
  const qty = Number(body?.qty);
  const note = typeof body?.note === "string" ? body.note.trim() : undefined;

  if (!skuId) return error(400, "skuId is required");
  if (!Number.isInteger(qty)) return error(400, "qty must be an integer");

  try {
    const inv = await prisma.$transaction(async (tx) => {
      if (mode === "set") {
        const current = await tx.inventoryItem.findUnique({ where: { skuId }, select: { onHand: true } });
        if (!current) throw new InventoryError(404, "inventory item not found");
        const delta = qty - current.onHand;
        if (delta === 0) return { onHand: current.onHand, reserved: (await tx.inventoryItem.findUnique({ where: { skuId }, select: { reserved: true } }))?.reserved ?? 0 };
        return adjustSku(tx, { skuId, delta, note });
      }
      return adjustSku(tx, { skuId, delta: qty, note });
    });

    return json({ inventory: inv });
  } catch (e) {
    if (e instanceof InventoryError) return error(e.status, e.message);
    console.error(e);
    return error(500, "internal error");
  }
}

