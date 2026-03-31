import AdminProductsClient from "./products-client";

export const dynamic = "force-dynamic";

export default function AdminProductsPage() {
  return (
    <section className="section">
      <header className="section__head">
        <p className="kicker">Catalog</p>
        <h1 className="h1">Products</h1>
        <p className="lead">Create products and SKUs. Inventory items are auto-created for each SKU.</p>
      </header>
      <AdminProductsClient />
    </section>
  );
}

