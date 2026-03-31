export const dynamic = "force-dynamic";

export default function AdminHomePage() {
  return (
    <section className="section">
      <header className="section__head">
        <p className="kicker">Admin</p>
        <h1 className="h1">Dashboard</h1>
        <p className="lead">Manage catalog, inventory, and orders.</p>
      </header>

      <div className="grid grid--3">
        <a className="card admin-tile" href="/admin/products">
          <h2 className="h3">Products</h2>
          <p className="muted">Create products and SKUs.</p>
        </a>
        <a className="card admin-tile" href="/admin/inventory">
          <h2 className="h3">Inventory</h2>
          <p className="muted">Inbound and adjust stock.</p>
        </a>
        <a className="card admin-tile" href="/admin/orders">
          <h2 className="h3">Orders</h2>
          <p className="muted">Confirm, cancel, and fulfill.</p>
        </a>
      </div>
    </section>
  );
}

