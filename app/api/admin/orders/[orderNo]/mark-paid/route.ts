import { prisma } from "../../../../../../lib/db";
import { requireAdmin } from "../../../../../../lib/auth";
import { error, json } from "../../../../../../lib/http";

export const runtime = "nodejs";

export async function POST(_req: Request, { params }: { params: Promise<{ orderNo: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const { orderNo } = await params;
  const updated = await prisma.order.updateMany({
    where: { orderNo, status: "AWAITING_PAYMENT" },
    data: { status: "PAID" },
  });
  if (updated.count === 0) return error(409, "order is not awaiting payment");
  return json({ ok: true });
}

