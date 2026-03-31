import AdminInventoryClient from "./inventory-client";

export const dynamic = "force-dynamic";

export default function AdminInventoryPage() {
  return (
    <section className="section">
      <header className="section__head">
        <p className="kicker">Stock</p>
        <h1 className="h1">Inventory</h1>
        <p className="lead">Inbound or adjust inventory for a SKU.</p>
      </header>
      <AdminInventoryClient />
    </section>
  );
}

