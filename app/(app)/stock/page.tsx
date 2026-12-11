"use client";
import { useState } from "react";
import { Img } from "@/components/product-card";
import { pname, useStore } from "@/lib/store";
export default function Stock() {
  const s = useStore(), [only, setOnly] = useState(false), [n, setN] = useState<Record<string, string>>({});
  const list = s.data.products.filter((p) => !only || p.stock <= p.min), total = s.data.products.reduce((a, p) => a + p.stock * p.price, 0);
  return <div className="page"><div className="bar"><h1>{s.t("stock")}</h1><label className="chk"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> {s.t("onlyAlerts")}</label></div>
    <div className="card"><table><thead><tr><th></th><th>{s.t("name")}</th><th>{s.t("stock")}</th><th>{s.t("min")}</th><th>{s.t("status")}</th><th>{s.t("restock")}</th></tr></thead><tbody>
      {list.map((p) => { const c = p.stock <= 0 ? "out" : p.stock <= p.min ? "low" : "ok"; return <tr key={p.id}><td className="tdimg"><Img p={p} /></td><td><b>{pname(p, s.lang)}</b></td><td>{p.stock}</td><td>{p.min}</td><td><span className={"pill p-" + c}>{s.t(c)}</span></td>
        <td className="acts"><button className="btn alt" onClick={() => s.adjustStock(p.id, 10)}>+10</button><button className="btn alt" onClick={() => s.adjustStock(p.id, 50)}>+50</button>
          <input className="in sm" type="number" placeholder="±" value={n[p.id] ?? ""} onChange={(e) => setN({ ...n, [p.id]: e.target.value })} aria-label={s.t("qty")} /><button className="btn" onClick={() => { const v = Math.trunc(Number(n[p.id])); if (v) { s.adjustStock(p.id, v); setN({ ...n, [p.id]: "" }); } }}>OK</button></td></tr>; })}</tbody></table>
      {list.length === 0 && <p className="empty">{s.t("noData")}</p>}</div><p className="mut">Σ {s.m(total)}</p></div>;
}
