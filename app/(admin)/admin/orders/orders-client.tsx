"use client";

import { useEffect, useState } from "react";

type OrderRow = {
  orderNo: string;
  status: string;
  email: string;
  confirmExpiresAt: string;
  createdAt: string;
};

async function apiJson(path: string, init?: RequestInit) {
  const res = await fetch(path, { credentials: "include", ...init });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

function fmt(ts: string) {
  try {
    return new Date(ts).toLocaleString();
  } catch {
    return ts;
  }
}

export default function AdminOrdersClient() {
  const [status, setStatus] = useState("");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const qs = status ? `?status=${encodeURIComponent(status)}` : "";
      const data = await apiJson(`/api/admin/orders${qs}`);
      setOrders((data.orders ?? []).map((o: any) => ({
        orderNo: o.orderNo,
        status: o.status,
        email: o.email,
        confirmExpiresAt: o.confirmExpiresAt,
        createdAt: o.createdAt,
      })));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return (
    <section className="card">
      <div className="admin-row">
        <div className="admin-row__left">
          <label className="label" style={{ margin: 0 }}>
            Status
          </label>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} style={{ minWidth: 240 }}>
            <option value="">All</option>
            <option value="PENDING_CONFIRMATION">PENDING_CONFIRMATION</option>
            <option value="AWAITING_PAYMENT">AWAITING_PAYMENT</option>
            <option value="PAID">PAID</option>
            <option value="FULFILLED">FULFILLED</option>
            <option value="CANCELED">CANCELED</option>
            <option value="EXPIRED">EXPIRED</option>
          </select>
        </div>
        <button className="button button--ghost" onClick={refresh} disabled={loading}>
          Refresh
        </button>
      </div>

      {error ? <p className="alert">{error}</p> : null}
      {loading ? <p className="muted">Loading...</p> : null}
      {!loading && orders.length === 0 ? <p className="muted">No orders.</p> : null}

      <div className="table table--orders">
        <div className="table__row table__head">
          <div>Order</div>
          <div>Status</div>
          <div>Customer</div>
          <div>Created</div>
          <div>Actions</div>
        </div>
        {orders.map((o) => (
          <div key={o.orderNo} className="table__row">
            <div>
              <code>{o.orderNo}</code>
              <div className="muted tiny">Confirm expires: {fmt(o.confirmExpiresAt)}</div>
            </div>
            <div>
              <span className="chip">{o.status}</span>
            </div>
            <div>{o.email}</div>
            <div className="muted tiny">{fmt(o.createdAt)}</div>
            <div className="admin-actions">
              <button
                className="button button--ghost"
                onClick={async () => {
                  setError(null);
                  try {
                    await apiJson(`/api/admin/orders/${o.orderNo}/cancel`, { method: "POST" });
                    await refresh();
                  } catch (e) {
                    setError(e instanceof Error ? e.message : String(e));
                  }
                }}
              >
                Cancel
              </button>
              <button
                className="button button--ghost"
                onClick={async () => {
                  setError(null);
                  try {
                    await apiJson(`/api/admin/orders/${o.orderNo}/mark-paid`, { method: "POST" });
                    await refresh();
                  } catch (e) {
                    setError(e instanceof Error ? e.message : String(e));
                  }
                }}
              >
                Mark paid
              </button>
              <button
                className="button button--primary"
                onClick={async () => {
                  setError(null);
                  try {
                    await apiJson(`/api/admin/orders/${o.orderNo}/fulfill`, { method: "POST" });
                    await refresh();
                  } catch (e) {
                    setError(e instanceof Error ? e.message : String(e));
                  }
                }}
              >
                Fulfill
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
