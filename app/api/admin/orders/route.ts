import { prisma } from "../../../../lib/db";
import { requireAdmin } from "../../../../lib/auth";
import { error, json } from "../../../../lib/http";
import { OrderStatus } from "@prisma/client";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const url = new URL(req.url);
  const statusParam = url.searchParams.get("status");
  const page = Math.max(1, Number(url.searchParams.get("page") ?? "1") || 1);
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get("pageSize") ?? "20") || 20));
  const skip = (page - 1) * pageSize;

  const status = statusParam && statusParam in OrderStatus ? (statusParam as OrderStatus) : null;
  if (statusParam && !status) return error(400, "invalid status");
  const where = status ? { status } : {};

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
      include: { items: true },
    }),
  ]);

  return json({ page, pageSize, total, orders });
}
