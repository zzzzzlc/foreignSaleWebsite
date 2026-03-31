"use client";

import { useEffect, useMemo, useState } from "react";

type AdminProduct = {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: string;
  coverImageUrl: string | null;
  skus: Array<{
    id: string;
    skuCode: string;
    name: string;
    priceCents: number;
    currency: string;
    status: string;
    inventoryItem?: { onHand: number; reserved: number } | null;
  }>;
};

async function apiJson(path: string, init?: RequestInit) {
  const res = await fetch(path, { credentials: "include", ...init });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

export default function AdminProductsClient() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newProduct, setNewProduct] = useState({
    slug: "",
    title: "",
    description: "",
    status: "DRAFT",
    coverImageUrl: "",
  });

  const [newSku, setNewSku] = useState({
    productId: "",
    skuCode: "",
    name: "",
    priceCents: 0,
    currency: "USD",
    status: "DRAFT",
  });

  const productOptions = useMemo(() => products.map((p) => ({ id: p.id, label: `${p.title} (${p.slug})` })), [products]);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiJson("/api/admin/products");
      setProducts(data.products ?? []);
      if (!newSku.productId && (data.products?.[0]?.id ?? "")) {
        setNewSku((s) => ({ ...s, productId: data.products[0].id }));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid grid--2">
      <section className="card">
        <h2 className="h3">Create product</h2>
        <form
          className="form"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            try {
              await apiJson("/api/admin/products", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  slug: newProduct.slug,
                  title: newProduct.title,
                  description: newProduct.description,
                  status: newProduct.status,
                  coverImageUrl: newProduct.coverImageUrl || null,
                }),
              });
              setNewProduct({ slug: "", title: "", description: "", status: "DRAFT", coverImageUrl: "" });
              await refresh();
            } catch (e2) {
              setError(e2 instanceof Error ? e2.message : String(e2));
            }
          }}
        >
          <div className="field">
            <label className="label">Slug</label>
            <input className="input" value={newProduct.slug} onChange={(e) => setNewProduct((p) => ({ ...p, slug: e.target.value }))} required />
          </div>
          <div className="field">
            <label className="label">Title</label>
            <input className="input" value={newProduct.title} onChange={(e) => setNewProduct((p) => ({ ...p, title: e.target.value }))} required />
          </div>
          <div className="field">
            <label className="label">Description</label>
            <textarea className="input" rows={4} value={newProduct.description} onChange={(e) => setNewProduct((p) => ({ ...p, description: e.target.value }))} required />
          </div>
          <div className="field">
            <label className="label">Status</label>
            <select className="input" value={newProduct.status} onChange={(e) => setNewProduct((p) => ({ ...p, status: e.target.value }))}>
              <option value="DRAFT">DRAFT</option>
              <option value="ACTIVE">ACTIVE</option>
            </select>
          </div>
          <div className="field">
            <label className="label">Cover image URL (optional)</label>
            <input className="input" value={newProduct.coverImageUrl} onChange={(e) => setNewProduct((p) => ({ ...p, coverImageUrl: e.target.value }))} />
          </div>
          <button className="button button--primary" type="submit">
            Create product
          </button>
        </form>
      </section>

      <section className="card">
        <h2 className="h3">Create SKU</h2>
        <form
          className="form"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            try {
              await apiJson("/api/admin/skus", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify(newSku),
              });
              setNewSku((s) => ({ ...s, skuCode: "", name: "", priceCents: 0 }));
              await refresh();
            } catch (e2) {
              setError(e2 instanceof Error ? e2.message : String(e2));
            }
          }}
        >
          <div className="field">
            <label className="label">Product</label>
            <select className="input" value={newSku.productId} onChange={(e) => setNewSku((s) => ({ ...s, productId: e.target.value }))} required>
              {productOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">SKU code</label>
            <input className="input" value={newSku.skuCode} onChange={(e) => setNewSku((s) => ({ ...s, skuCode: e.target.value }))} required />
          </div>
          <div className="field">
            <label className="label">Name</label>
            <input className="input" value={newSku.name} onChange={(e) => setNewSku((s) => ({ ...s, name: e.target.value }))} required />
          </div>
          <div className="grid grid--2">
            <div className="field">
              <label className="label">Price (cents)</label>
              <input className="input" type="number" value={newSku.priceCents} onChange={(e) => setNewSku((s) => ({ ...s, priceCents: Number(e.target.value) }))} min={0} required />
            </div>
            <div className="field">
              <label className="label">Currency</label>
              <input className="input" value={newSku.currency} onChange={(e) => setNewSku((s) => ({ ...s, currency: e.target.value.toUpperCase() }))} />
            </div>
          </div>
          <div className="field">
            <label className="label">Status</label>
            <select className="input" value={newSku.status} onChange={(e) => setNewSku((s) => ({ ...s, status: e.target.value }))}>
              <option value="DRAFT">DRAFT</option>
              <option value="ACTIVE">ACTIVE</option>
            </select>
          </div>
          <button className="button button--primary" type="submit">
            Create SKU
          </button>
        </form>
      </section>

      <section className="card" style={{ gridColumn: "1 / -1" }}>
        <div className="admin-row">
          <h2 className="h3">Current catalog</h2>
          <button className="button button--ghost" onClick={refresh} disabled={loading}>
            Refresh
          </button>
        </div>
        {error ? <p className="alert">{error}</p> : null}
        {loading ? <p className="muted">Loading...</p> : null}
        {!loading && products.length === 0 ? <p className="muted">No products yet.</p> : null}

        <div className="grid grid--2">
          {products.map((p) => (
            <article key={p.id} className="card">
              <div className="admin-row">
                <div>
                  <h3 className="h3">{p.title}</h3>
                  <p className="muted tiny">
                    <span className="chip">{p.status}</span> <span className="muted">/</span> <code>{p.slug}</code>
                  </p>
                </div>
                <button
                  className="button button--ghost"
                  onClick={async () => {
                    setError(null);
                    try {
                      await apiJson(`/api/admin/products/${p.id}`, { method: "DELETE" });
                      await refresh();
                    } catch (e2) {
                      setError(e2 instanceof Error ? e2.message : String(e2));
                    }
                  }}
                >
                  Delete
                </button>
              </div>

              <div className="table">
                <div className="table__row table__head">
                  <div>SKU</div>
                  <div>Price</div>
                  <div>Stock</div>
                </div>
                {p.skus.length === 0 ? (
                  <div className="table__row">
                    <div className="muted" style={{ gridColumn: "1 / -1" }}>
                      No SKUs yet.
                    </div>
                  </div>
                ) : (
                  p.skus.map((sku) => {
                    const onHand = sku.inventoryItem?.onHand ?? 0;
                    const reserved = sku.inventoryItem?.reserved ?? 0;
                    const available = onHand - reserved;
                    return (
                      <div key={sku.id} className="table__row">
                        <div>
                          <div style={{ fontWeight: 700 }}>{sku.name}</div>
                          <div className="muted tiny">
                            <code>{sku.skuCode}</code> <span className="muted">·</span> <span className="chip">{sku.status}</span>
                          </div>
                        </div>
                        <div>
                          {(sku.priceCents / 100).toFixed(2)} {sku.currency}
                        </div>
                        <div>
                          {available} <span className="muted tiny">avail</span>{" "}
                          <span className="muted tiny">
                            ({onHand} onHand / {reserved} reserved)
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

