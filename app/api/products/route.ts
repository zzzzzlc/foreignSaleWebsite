import { prisma } from "../../../lib/db";
import { json } from "../../../lib/http";
import { ProductStatus, SkuStatus } from "@prisma/client";

export const runtime = "nodejs";

export async function GET() {
  const products = await prisma.product.findMany({
    where: { status: ProductStatus.ACTIVE },
    orderBy: { createdAt: "desc" },
    include: {
      skus: {
        where: { status: SkuStatus.ACTIVE },
        include: { inventoryItem: true },
      },
    },
  });

  const result = products.map((p) => {
    const activeSkus = p.skus;
    const minPriceSku = activeSkus.reduce<typeof activeSkus[number] | null>((acc, sku) => {
      if (!acc) return sku;
      return sku.priceCents < acc.priceCents ? sku : acc;
    }, null);

    const inStock = activeSkus.some((sku) => {
      const inv = sku.inventoryItem;
      if (!inv) return false;
      return inv.onHand - inv.reserved > 0;
    });

    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      description: p.description,
      coverImageUrl: p.coverImageUrl,
      status: p.status,
      priceFrom: minPriceSku ? { priceCents: minPriceSku.priceCents, currency: minPriceSku.currency } : null,
      inStock,
    };
  });

  return json({ products: result });
}

