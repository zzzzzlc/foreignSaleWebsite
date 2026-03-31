import { prisma } from "../../../../lib/db";
import { error, json } from "../../../../lib/http";
import { releaseSku, InventoryError } from "../../../../lib/inventory";

export const runtime = "nodejs";

function isAuthorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = req.headers.get("authorization") ?? "";
  return auth === `Bearer ${secret}`;
}

async function handle(req: Request) {
  if (!isAuthorized(req)) return error(401, "unauthorized");

  const now = new Date();
  const candidates = await prisma.order.findMany({
    where: {
      status: "PENDING_CONFIRMATION",
      confirmExpiresAt: { lt: now },
    },
    select: { id: true },
    take: 200,
  });

  let expired = 0;
  let errors = 0;

  for (const c of candidates) {
    try {
      const didExpire = await prisma.$transaction(async (tx) => {
        const updated = await tx.order.updateMany({
          where: { id: c.id, status: "PENDING_CONFIRMATION", confirmExpiresAt: { lt: now } },
          data: { status: "EXPIRED" },
        });
        if (updated.count === 0) return false;

        const items = await tx.orderItem.findMany({ where: { orderId: c.id }, select: { skuId: true, qty: true } });
        const qtyBySku = new Map<string, number>();
        for (const it of items) qtyBySku.set(it.skuId, (qtyBySku.get(it.skuId) ?? 0) + it.qty);

        for (const [skuId, qty] of qtyBySku.entries()) {
          await releaseSku(tx, { skuId, qty, refOrderId: c.id });
        }
        return true;
      });

      if (didExpire) expired += 1;
    } catch (e) {
      errors += 1;
      if (e instanceof InventoryError) continue;
      console.error(e);
    }
  }

  return json({ ok: true, scanned: candidates.length, expired, errors });
}

export async function GET(req: Request) {
  return handle(req);
}

export async function POST(req: Request) {
  return handle(req);
}

