"use client";
import { useState } from "react";
import { dmy, hm, useStore } from "@/lib/store";
export default function Ventes() {
  const s = useStore(), [q, setQ] = useState(""), list = s.data.sales.filter((x) => !q || String(x.no).includes(q.replace("#", "")) || dmy(x.at).includes(q));
  return <div className="page"><div className="bar"><h1>{s.t("sales")} ({list.length})</h1><input className="in" style={{ maxWidth: 240 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`${s.t("ticket")} / ${s.t("date")}`} /></div>
    {list.slice(0, 200).map((x) => <details className="card sale" key={x.id}><summary><b>#{x.no}</b><span>{dmy(x.at)} {hm(x.at)}</span><span className="mut">{x.lines.reduce((a, l) => a + l.qty, 0)} {s.t("items")}</span><span className="pill p-ok">{s.t(x.method)}</span><b className="tot">{s.m(x.total)}</b></summary>
      <table><tbody>{x.lines.map((l, i) => <tr key={i}><td>{l.name}</td><td>{l.qty} x {s.m(l.price)}</td><td>{s.m(l.qty * l.price)}</td></tr>)}</tbody></table>
      {x.discountPct > 0 && <p className="mut">{s.t("discount")} {x.discountPct}%</p>}<button className="btn alt" onClick={() => s.printReceipt(x)}>{s.t("reprint")}</button></details>)}
    {list.length === 0 && <p className="empty">{s.t("noData")}</p>}</div>;
}
