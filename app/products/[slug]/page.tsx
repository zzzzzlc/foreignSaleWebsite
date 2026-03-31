import Link from "next/link";
import { prisma } from "../../../lib/db";
import { ProductStatus, SkuStatus } from "@prisma/client";
import PlaceOrderForm from "../../../components/PlaceOrderForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, status: ProductStatus.ACTIVE },
    select: { title: true, description: true },
  });
  return {
    title: product ? product.title : "Product",
    description: product?.description,
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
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

  if (!product) {
    return (
      <main className="shell">
        <header className="page-header">
          <h1 className="h1">Product not found</h1>
          <p className="lead">The product you requested does not exist.</p>
        </header>
        <Link className="button button--primary" href="/products">
          Back to products
        </Link>
      </main>
    );
  }

  const skus = product.skus.map((sku) => {
    const onHand = sku.inventoryItem?.onHand ?? 0;
    const reserved = sku.inventoryItem?.reserved ?? 0;
    return {
      id: sku.id,
      skuCode: sku.skuCode,
      name: sku.name,
      priceCents: sku.priceCents,
      currency: sku.currency,
      inventory: { onHand, reserved, available: onHand - reserved },
    };
  });

  return (
    <main className="shell">
      <nav className="breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/products">Products</Link>
        <span>/</span>
        <span aria-current="page">{product.title}</span>
      </nav>

      <header className="product-hero">
        <div className="product-hero__copy">
          <p className="kicker">Product</p>
          <h1 className="h1">{product.title}</h1>
          <p className="lead">{product.description}</p>
          <div className="actions">
            <Link className="button button--ghost" href="/products">
              Browse more
            </Link>
          </div>
        </div>
        <aside className="product-hero__panel card">
          <h2 className="h3">Order now</h2>
          <p className="muted tiny">
            Place an order to lock inventory. You have 10 minutes to confirm the order, otherwise inventory is released.
          </p>
          <PlaceOrderForm skus={skus} />
        </aside>
      </header>

      <section className="card">
        <h2 className="h3">Available SKUs</h2>
        <div className="table">
          <div className="table__row table__head">
            <div>SKU</div>
            <div>Price</div>
            <div>Available</div>
          </div>
          {skus.map((sku) => (
            <div key={sku.id} className="table__row">
              <div>
                <div style={{ fontWeight: 700 }}>{sku.name}</div>
                <div className="muted tiny">
                  <code>{sku.skuCode}</code>
                </div>
              </div>
              <div>
                {(sku.priceCents / 100).toFixed(2)} {sku.currency}
              </div>
              <div>
                {sku.inventory.available} <span className="muted tiny">({sku.inventory.onHand} onHand / {sku.inventory.reserved} reserved)</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
