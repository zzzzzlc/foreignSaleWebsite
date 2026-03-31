"use client";

import { useEffect, useMemo, useState } from "react";

type SkuOption = {
  id: string;
  label: string;
};

async function apiJson(path: string, init?: RequestInit) {
  const res = await fetch(path, { credentials: "include", ...init });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

export default function AdminInventoryClient() {
  const [skuOptions, setSkuOptions] = useState<SkuOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [skuId, setSkuId] = useState("");
  const [qty, setQty] = useState(10);
  const [note, setNote] = useState("");

  const [adjustMode, setAdjustMode] = useState<"delta" | "set">("delta");
  const [adjustQty, setAdjustQty] = useState(0);
  const [adjustNote, setAdjustNote] = useState("");

  const skuLabel = useMemo(() => skuOptions.find((s) => s.id === skuId)?.label ?? "", [skuOptions, skuId]);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiJson("/api/admin/products");
      const opts: SkuOption[] = [];
      for (const p of data.products ?? []) {
        for (const sku of p.skus ?? []) {
          opts.push({ id: sku.id, label: `${sku.name} (${sku.skuCode}) / ${p.title}` });
        }
      }
      setSkuOptions(opts);
      if (!skuId && opts[0]) setSkuId(opts[0].id);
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
        <div className="admin-row">
          <h2 className="h3">Inbound</h2>
          <button className="button button--ghost" onClick={refresh} disabled={loading}>
            Refresh
          </button>
        </div>
        <p className="muted tiny">Adds to on-hand inventory. Uses an audited movement record.</p>
        <form
          className="form"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setMessage(null);
            try {
              const data = await apiJson("/api/admin/inventory/inbound", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ skuId, qty, note: note || undefined }),
              });
              setMessage(`Inbound success for ${skuLabel}. onHand=${data.inventory.onHand} reserved=${data.inventory.reserved}`);
              setNote("");
            } catch (e2) {
              setError(e2 instanceof Error ? e2.message : String(e2));
            }
          }}
        >
          <div className="field">
            <label className="label">SKU</label>
            <select className="input" value={skuId} onChange={(e) => setSkuId(e.target.value)} required>
              {skuOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">Qty</label>
            <input className="input" type="number" value={qty} min={1} onChange={(e) => setQty(Number(e.target.value))} />
          </div>
          <div className="field">
            <label className="label">Note (optional)</label>
            <input className="input" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          {message ? <p className="success">{message}</p> : null}
          {error ? <p className="alert">{error}</p> : null}
          <button className="button button--primary" type="submit">
            Inbound
          </button>
        </form>
      </section>

      <section className="card">
        <h2 className="h3">Adjust</h2>
        <p className="muted tiny">Delta adds/subtracts; Set changes on-hand to an exact value (cannot go below reserved).</p>
        <form
          className="form"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setMessage(null);
            try {
              const data = await apiJson("/api/admin/inventory/adjust", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ skuId, mode: adjustMode, qty: adjustQty, note: adjustNote || undefined }),
              });
              setMessage(`Adjust success for ${skuLabel}. onHand=${data.inventory.onHand} reserved=${data.inventory.reserved}`);
              setAdjustNote("");
            } catch (e2) {
              setError(e2 instanceof Error ? e2.message : String(e2));
            }
          }}
        >
          <div className="field">
            <label className="label">SKU</label>
            <select className="input" value={skuId} onChange={(e) => setSkuId(e.target.value)} required>
              {skuOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid--2">
            <div className="field">
              <label className="label">Mode</label>
              <select className="input" value={adjustMode} onChange={(e) => setAdjustMode(e.target.value as "delta" | "set")}>
                <option value="delta">delta</option>
                <option value="set">set</option>
              </select>
            </div>
            <div className="field">
              <label className="label">Qty</label>
              <input className="input" type="number" value={adjustQty} onChange={(e) => setAdjustQty(Number(e.target.value))} />
            </div>
          </div>
          <div className="field">
            <label className="label">Note (optional)</label>
            <input className="input" value={adjustNote} onChange={(e) => setAdjustNote(e.target.value)} />
          </div>
          {message ? <p className="success">{message}</p> : null}
          {error ? <p className="alert">{error}</p> : null}
          <button className="button button--primary" type="submit">
            Adjust
          </button>
        </form>
      </section>
    </div>
  );
}

