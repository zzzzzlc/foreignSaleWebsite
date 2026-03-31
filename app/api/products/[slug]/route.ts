import { prisma } from "../../../../lib/db";
import { error, json } from "../../../../lib/http";
import { ProductStatus, SkuStatus } from "@prisma/client";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, status: ProductStatus.ACTIVE },
    include: {
      skus: {
        where: { status: SkuStatus.ACTIVE },
        include: { inventoryItem: true },
      },
    },
  });

  if (!product) return error(404, "product not found");

  const skus = product.skus.map((sku) => {
    const inv = sku.inventoryItem;
    const onHand = inv?.onHand ?? 0;
    const reserved = inv?.reserved ?? 0;
    return {
      id: sku.id,
      skuCode: sku.skuCode,
      name: sku.name,
      priceCents: sku.priceCents,
      currency: sku.currency,
      imageUrls: JSON.parse(sku.imageUrlsJson) as string[],
      inventory: {
        onHand,
        reserved,
        available: onHand - reserved,
      },
    };
  });

  return json({
    product: {
      id: product.id,
      slug: product.slug,
      title: product.title,
      description: product.description,
      coverImageUrl: product.coverImageUrl,
      skus,
    },
  });
}

