"use client";

import { useEffect, useState } from "react";

async function apiJson(path: string, init?: RequestInit) {
  const res = await fetch(path, init);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

function fmtDate(value: string) {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
}

export default function OrderPage({ params }: { params: { orderNo: string } }) {
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiJson(`/api/orders/${encodeURIComponent(params.orderNo)}?email=${encodeURIComponent(email)}`);
      setOrder(data.order);
    } catch (e) {
      setOrder(null);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const initialEmail = sp.get("email") ?? "";
    if (initialEmail) {
      setEmail(initialEmail);
      // load using initialEmail without waiting for state update
      (async () => {
        setLoading(true);
        setError(null);
        try {
          const data = await apiJson(
            `/api/orders/${encodeURIComponent(params.orderNo)}?email=${encodeURIComponent(initialEmail)}`,
          );
          setOrder(data.order);
        } catch (e) {
          setOrder(null);
          setError(e instanceof Error ? e.message : String(e));
        } finally {
          setLoading(false);
        }
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canConfirm = order?.status === "PENDING_CONFIRMATION";

  return (
    <main className="shell">
      <header className="page-header">
        <p className="kicker">Order</p>
        <h1 className="h1">
          <code>{params.orderNo}</code>
        </h1>
        <p className="lead">Enter the same email used at checkout to view and confirm this order.</p>
      </header>

      <section className="card">
        <form
          className="form"
          onSubmit={async (e) => {
            e.preventDefault();
            await load();
          }}
        >
          <div className="field">
            <label className="label">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          {error ? <p className="alert">{error}</p> : null}
          <button className="button button--primary" type="submit" disabled={loading}>
            {loading ? "Loading..." : "Load order"}
          </button>
        </form>
      </section>

      {order ? (
        <>
          <section className="section">
            <div className="grid grid--2">
              <article className="card">
                <h2 className="h3">Status</h2>
                <p className="muted">
                  <span className="chip">{order.status}</span>
                </p>
                <p className="muted tiny">Created: {fmtDate(order.createdAt)}</p>
                <p className="muted tiny">Confirm expires: {fmtDate(order.confirmExpiresAt)}</p>
              </article>
              <article className="card">
                <h2 className="h3">Shipping</h2>
                <p className="muted tiny">
                  {order.shippingAddress?.name} / {order.shippingAddress?.country}
                </p>
                <p className="muted tiny">
                  {order.shippingAddress?.address1}, {order.shippingAddress?.city} {order.shippingAddress?.postalCode}
                </p>
              </article>
            </div>
          </section>

          <section className="card">
            <h2 className="h3">Items</h2>
            <div className="table">
              <div className="table__row table__head">
                <div>Item</div>
                <div>Qty</div>
                <div>Unit</div>
              </div>
              {order.items.map((it: any) => (
                <div key={it.skuId} className="table__row">
                  <div>
                    <div style={{ fontWeight: 700 }}>{it.sku?.name}</div>
                    <div className="muted tiny">
                      <code>{it.sku?.skuCode}</code> <span className="muted">·</span> {it.sku?.product?.title}
                    </div>
                  </div>
                  <div>{it.qty}</div>
                  <div>
                    {(it.unitPriceCentsSnapshot / 100).toFixed(2)} {it.currencySnapshot}
                  </div>
                </div>
              ))}
            </div>

            {canConfirm ? (
              <div className="actions">
                <button
                  className="button button--primary"
                  disabled={confirming}
                  onClick={async () => {
                    setConfirming(true);
                    setError(null);
                    try {
                      await apiJson(`/api/orders/${encodeURIComponent(params.orderNo)}/confirm`, {
                        method: "POST",
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify({ email }),
                      });
                      await load();
                    } catch (e) {
                      setError(e instanceof Error ? e.message : String(e));
                    } finally {
                      setConfirming(false);
                    }
                  }}
                >
                  {confirming ? "Confirming..." : "Confirm order"}
                </button>
                <p className="muted tiny">
                  Confirming moves the order to <code>AWAITING_PAYMENT</code> (offline payment flow).
                </p>
              </div>
            ) : null}
          </section>
        </>
      ) : null}
    </main>
  );
}
