import { prisma } from "../../../../lib/db";
import { error, json } from "../../../../lib/http";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const url = new URL(req.url);
  const email = (url.searchParams.get("email") ?? "").trim().toLowerCase();
  if (!email) return error(400, "email is required");

  const order = await prisma.order.findUnique({
    where: { orderNo },
    include: {
      items: {
        include: {
          sku: {
            include: { product: true },
          },
        },
      },
    },
  });

  if (!order || order.email.toLowerCase() !== email) return error(404, "order not found");

  return json({
    order: {
      orderNo: order.orderNo,
      status: order.status,
      email: order.email,
      shippingAddress: JSON.parse(order.shippingAddress),
      note: order.note,
      confirmExpiresAt: order.confirmExpiresAt,
      confirmedAt: order.confirmedAt,
      createdAt: order.createdAt,
      items: order.items.map((it) => ({
        skuId: it.skuId,
        qty: it.qty,
        unitPriceCentsSnapshot: it.unitPriceCentsSnapshot,
        currencySnapshot: it.currencySnapshot,
        sku: {
          skuCode: it.sku.skuCode,
          name: it.sku.name,
          product: { slug: it.sku.product.slug, title: it.sku.product.title },
        },
      })),
    },
  });
}

