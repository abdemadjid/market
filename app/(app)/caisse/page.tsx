"use client";
import { useRef, useState } from "react";
import CartPanel from "@/components/cart-panel";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/lib/store";
export default function Caisse() {
  const s = useStore(), [q, setQ] = useState(""), ref = useRef<HTMLInputElement>(null), k = q.trim().toLowerCase();
  const list = s.data.products.filter((p) => !k || p.barcode.includes(k) || Object.values(p.name).some((n) => n?.toLowerCase().includes(k)));
  const enter = () => { // un lecteur de codes-barres « tape » le code puis Entrée
    const p = s.data.products.find((x) => x.barcode === q.trim()) ?? (list.length === 1 ? list[0] : undefined);
    if (p) { s.add(p.id); setQ(""); } else if (q.trim()) s.toast(s.t("notFound"), "err"); ref.current?.focus();
  };
  return <div className="page"><div className="home"><div><input ref={ref} className="in scan" autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && enter()} placeholder={"▮▮ " + s.t("scan")} aria-label={s.t("scan")} />
    <div className="pgrid" style={{ marginTop: 14 }}>{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>{list.length === 0 && <p className="empty">{s.t("notFound")}</p>}</div><CartPanel /></div>
</div>;
}
