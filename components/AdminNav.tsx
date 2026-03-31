"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

async function post(path: string) {
  const res = await fetch(path, { method: "POST", credentials: "include" });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
}

export default function AdminNav({ email }: { email: string }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  return (
    <header className="admin-bar card">
      <div className="admin-bar__left">
        <a className="admin-bar__brand" href="/admin">
          Admin
        </a>
        <nav className="admin-bar__nav">
          <a href="/admin/products">Products</a>
          <a href="/admin/inventory">Inventory</a>
          <a href="/admin/orders">Orders</a>
        </nav>
      </div>
      <div className="admin-bar__right">
        <span className="chip">{email}</span>
        <button
          className="button button--ghost"
          disabled={loggingOut}
          onClick={async () => {
            setLoggingOut(true);
            try {
              await post("/api/admin/auth/logout");
              router.replace("/admin/login");
              router.refresh();
            } finally {
              setLoggingOut(false);
            }
          }}
        >
          {loggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </header>
  );
}

