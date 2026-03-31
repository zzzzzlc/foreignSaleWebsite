"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type SkuView = {
  id: string;
  skuCode: string;
  name: string;
  priceCents: number;
  currency: string;
  inventory: { available: number };
};

async function postJson(path: string, body: unknown) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

export default function PlaceOrderForm({ skus }: { skus: SkuView[] }) {
  const router = useRouter();
  const skuOptions = useMemo(() => skus.map((s) => ({ id: s.id, label: `${s.name} (${s.skuCode})` })), [skus]);
  const [skuId, setSkuId] = useState(skuOptions[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [address1, setAddress1] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="form"
      onSubmit={async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
          const data = await postJson("/api/orders", {
            skuId,
            qty,
            email,
            shippingAddress: {
              name,
              country,
              address1,
              city,
              postalCode,
            },
            note: note || undefined,
          });

          const orderNo = data?.order?.orderNo;
          if (!orderNo) throw new Error("Order created but orderNo missing");
          router.push(`/orders/${encodeURIComponent(orderNo)}?email=${encodeURIComponent(email)}`);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setSubmitting(false);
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
          <label className="label">Qty</label>
          <input className="input" type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} required />
        </div>
        <div className="field">
          <label className="label">Email</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
      </div>

      <div className="field">
        <label className="label">Name</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>

      <div className="grid grid--2">
        <div className="field">
          <label className="label">Country</label>
          <input className="input" value={country} onChange={(e) => setCountry(e.target.value)} required />
        </div>
        <div className="field">
          <label className="label">City</label>
          <input className="input" value={city} onChange={(e) => setCity(e.target.value)} required />
        </div>
      </div>

      <div className="field">
        <label className="label">Address</label>
        <input className="input" value={address1} onChange={(e) => setAddress1(e.target.value)} required />
      </div>

      <div className="field">
        <label className="label">Postal code</label>
        <input className="input" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required />
      </div>

      <div className="field">
        <label className="label">Note (optional)</label>
        <textarea className="input" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      {error ? <p className="alert">{error}</p> : null}

      <button className="button button--primary button--full" type="submit" disabled={submitting}>
        {submitting ? "Submitting..." : "Place order"}
      </button>
    </form>
  );
}

