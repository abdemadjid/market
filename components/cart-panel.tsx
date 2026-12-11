"use client";
import { useEffect, useState } from "react";
import { Ico } from "./icons";
import { Img } from "./product-card";
import { pname, useStore } from "@/lib/store";
export default function CartPanel() {
  const s = useStore(), { lines, count, subtotal, discount, total } = s.cartInfo, [method, setMethod] = useState<"cash" | "card">("cash");
  const ok = () => { if (lines.length) s.validate(method); };
  const pr = () => { if (lines.length) s.printReceipt({ at: Date.now(), lines: lines.map((l) => ({ id: l.p.id, name: pname(l.p, s.lang), price: l.p.price, qty: l.qty })), subtotal, discountPct: s.discountPct, total, provisional: true }); else if (s.lastSale) s.printReceipt(s.lastSale); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "F10") { e.preventDefault(); ok(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });
  return (
    <aside className="cart">
      <div className="cart-h"><div className="ch-l"><Ico n="cart" size={24} /><b>{s.t("cart")}</b><span className="badge">{count}</span></div><button className="ghost" onClick={s.clear}><Ico n="trash" size={16} /> {s.t("clear")}</button></div>
      <div className="cart-lines">{lines.length === 0 && <p className="empty">{s.t("cartEmpty")}</p>}
        {lines.map(({ p, qty }) => <div className="cl" key={p.id}><div className="thumb"><Img p={p} /></div>
          <div className="cl-n"><b>{pname(p, s.lang)}</b><div className="q"><button aria-label="-" onClick={() => s.setQty(p.id, qty - 1)}>−</button><span>{s.m(p.price)} x {qty}</span><button aria-label="+" onClick={() => s.setQty(p.id, qty + 1)}>+</button></div></div>
          <b className="cl-t">{s.m(p.price * qty)}</b><button className="rm" aria-label={s.t("del")} onClick={() => s.remove(p.id)}><Ico n="x" size={18} /></button></div>)}</div>
      <div className="cart-sum"><div className="row"><span>{s.t("subtotal")}</span><b>{s.m(subtotal)}</b></div>
        <div className="row"><span>{s.t("discount")}</span><span className="disc"><input type="number" min={0} max={100} value={s.discountPct} onChange={(e) => s.setDiscountPct(Number(e.target.value))} aria-label={s.t("discount")} /> %</span><b>{s.m(discount)}</b></div></div>
      <div className="cart-total"><span>{s.t("total")}</span><b>{s.m(total)}</b></div>
      <div className="pay"><b>{s.t("payMode")}</b><div className="tiles">{(["cash", "card"] as const).map((k) => <button key={k} className={"tile" + (method === k ? " on" : "")} onClick={() => setMethod(k)}><Ico n={k} size={22} />{s.t(k)}</button>)}</div></div>
      <div className="cart-act"><button className="validate" disabled={!lines.length} onClick={ok}><Ico n="check" size={20} /> {s.t("validate")}</button><button className="print" onClick={pr} aria-label={s.t("print")}><Ico n="print" size={22} /></button></div>
    </aside>
  );
}
