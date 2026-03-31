import { prisma } from "../../../../../lib/db";
import { requireAdmin } from "../../../../../lib/auth";
import { error, json } from "../../../../../lib/http";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ orderNo: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const { orderNo } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNo },
    include: {
      items: { include: { sku: { include: { product: true } } } },
    },
  });
  if (!order) return error(404, "order not found");
  return json({ order });
}

