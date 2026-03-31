import AdminOrdersClient from "./orders-client";

export const dynamic = "force-dynamic";

export default function AdminOrdersPage() {
  return (
    <section className="section">
      <header className="section__head">
        <p className="kicker">Ops</p>
        <h1 className="h1">Orders</h1>
        <p className="lead">Review, cancel, mark paid, and fulfill orders.</p>
      </header>
      <AdminOrdersClient />
    </section>
  );
}

