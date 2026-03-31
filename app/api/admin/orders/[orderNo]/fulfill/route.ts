import { prisma } from "../../../../../../lib/db";
import { requireAdmin } from "../../../../../../lib/auth";
import { error, json } from "../../../../../../lib/http";
import { shipSku, InventoryError } from "../../../../../../lib/inventory";

export const runtime = "nodejs";

export async function POST(_req: Request, { params }: { params: Promise<{ orderNo: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const { orderNo } = await params;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { orderNo }, include: { items: true } });
      if (!order) throw new InventoryError(404, "order not found");
      if (order.status !== "PAID") throw new InventoryError(409, "order must be PAID to fulfill");

      const qtyBySku = new Map<string, number>();
      for (const it of order.items) qtyBySku.set(it.skuId, (qtyBySku.get(it.skuId) ?? 0) + it.qty);
      for (const [skuId, qty] of qtyBySku.entries()) {
        await shipSku(tx, { skuId, qty, refOrderId: order.id });
      }

      await tx.order.update({ where: { id: order.id }, data: { status: "FULFILLED" } });
      return { ok: true };
    });

    return json(result);
  } catch (e) {
    if (e instanceof InventoryError) return error(e.status, e.message);
    console.error(e);
    return error(500, "internal error");
  }
}

