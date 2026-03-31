import { prisma } from "../../../../../../lib/db";
import { requireAdmin } from "../../../../../../lib/auth";
import { error, json } from "../../../../../../lib/http";
import { releaseSku, InventoryError } from "../../../../../../lib/inventory";

export const runtime = "nodejs";

export async function POST(_req: Request, { params }: { params: Promise<{ orderNo: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const { orderNo } = await params;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { orderNo }, include: { items: true } });
      if (!order) throw new InventoryError(404, "order not found");
      if (order.status === "CANCELED" || order.status === "EXPIRED") return { ok: true, status: order.status };
      if (order.status === "FULFILLED") throw new InventoryError(409, "cannot cancel fulfilled order");

      await tx.order.update({ where: { id: order.id }, data: { status: "CANCELED" } });

      const qtyBySku = new Map<string, number>();
      for (const it of order.items) qtyBySku.set(it.skuId, (qtyBySku.get(it.skuId) ?? 0) + it.qty);
      for (const [skuId, qty] of qtyBySku.entries()) {
        await releaseSku(tx, { skuId, qty, refOrderId: order.id });
      }

      return { ok: true, status: "CANCELED" };
    });

    return json(result);
  } catch (e) {
    if (e instanceof InventoryError) return error(e.status, e.message);
    console.error(e);
    return error(500, "internal error");
  }
}

