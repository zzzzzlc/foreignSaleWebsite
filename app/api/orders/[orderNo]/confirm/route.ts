import { prisma } from "../../../../../lib/db";
import { error, json, readJson } from "../../../../../lib/http";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const body = await readJson(req);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email) return error(400, "email is required");

  const order = await prisma.order.findUnique({ where: { orderNo } });
  if (!order || order.email.toLowerCase() !== email) return error(404, "order not found");

  if (order.status !== "PENDING_CONFIRMATION") return error(409, "order is not pending confirmation");
  if (order.confirmExpiresAt.getTime() < Date.now()) return error(409, "order expired");

  const updated = await prisma.order.updateMany({
    where: { id: order.id, status: "PENDING_CONFIRMATION" },
    data: { status: "AWAITING_PAYMENT", confirmedAt: new Date() },
  });

  if (updated.count === 0) return error(409, "order already updated");

  return json({ ok: true });
}

