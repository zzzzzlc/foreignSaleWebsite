import Link from "next/link";
import { prisma } from "../../lib/db";
import { ProductStatus, SkuStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Products",
  description: "Browse products and place an order.",
};

export default async function ProductsPage() {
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

  return (
    <main className="shell">
      <header className="page-header">
        <div>
          <p className="kicker">Product Catalog</p>
          <h1 className="h1">Ready-to-order items</h1>
        </div>
        <p className="lead">Browse products backed by live inventory. Place an order directly from a product page.</p>
      </header>

      {products.length === 0 ? (
        <section className="card">
          <h2 className="h3">No products yet</h2>
          <p className="muted">
            Sign in as admin to create products and SKUs, then inbound inventory.
          </p>
        </section>
      ) : (
        <section className="grid grid--3">
          {products.map((p) => {
            const minSku = p.skus.reduce<typeof p.skus[number] | null>((acc, sku) => {
              if (!acc) return sku;
              return sku.priceCents < acc.priceCents ? sku : acc;
            }, null);
            const inStock = p.skus.some((sku) => (sku.inventoryItem?.onHand ?? 0) - (sku.inventoryItem?.reserved ?? 0) > 0);
            return (
              <article key={p.id} className="card card--product">
                <div className="card__top">
                  <h2 className="h3">{p.title}</h2>
                  <p className="muted">{p.description}</p>
                </div>
                <dl className="specs">
                  {minSku ? (
                    <>
                      <dt>From</dt>
                      <dd>
                        {(minSku.priceCents / 100).toFixed(2)} {minSku.currency}
                      </dd>
                    </>
                  ) : null}
                  <>
                    <dt>Stock</dt>
                    <dd>{inStock ? "In stock" : "Out of stock"}</dd>
                  </>
                </dl>
                <Link className="button button--primary" href={`/products/${p.slug}`}>
                  View details
                </Link>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

