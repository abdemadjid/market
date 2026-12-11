"use client";
import { dmy, hm, useStore } from "@/lib/store";
export default function Rapports() {
  const s = useStore(), sales = s.data.sales;
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i)); return d.getTime(); });
  const rev = days.map((d) => sales.filter((x) => x.at >= d && x.at < d + 864e5).reduce((a, x) => a + x.total, 0)), max = Math.max(1, ...rev);
  const agg: Record<string, { n: string; q: number; r: number }> = {}; sales.forEach((x) => x.lines.forEach((l) => { const a = (agg[l.id] ??= { n: l.name, q: 0, r: 0 }); a.q += l.qty; a.r += l.qty * l.price; }));
  const top = Object.values(agg).sort((a, b) => b.r - a.r).slice(0, 5), cash = sales.filter((x) => x.method === "cash").length, total = sales.reduce((a, x) => a + x.total, 0);
  const csv = () => { const rows = ["no;date;heure;articles;remise%;total;paiement", ...sales.map((x) => [x.no, dmy(x.at), hm(x.at), x.lines.map((l) => `${l.qty}x${l.name}`).join(" | "), x.discountPct, x.total, x.method].join(";"))];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.join("\n")], { type: "text/csv;charset=utf-8" })); a.download = "ventes.csv"; a.click(); };
  return <div className="page"><div className="bar"><h1>{s.t("reports")}</h1><button className="btn" onClick={csv}>⬇ {s.t("export")}</button></div>
    <div className="kpis"><div className="kpi k-blue"><div><small>{s.t("orders")}</small><b>{sales.length}</b></div></div><div className="kpi k-green"><div><small>{s.t("revenue")}</small><b>{s.m(total)}</b></div></div><div className="kpi k-purple"><div><small>{s.t("cash")} / {s.t("card")}</small><b>{cash} / {sales.length - cash}</b></div></div></div>
    <div className="card"><h3>{s.t("last7")}</h3><svg viewBox="0 0 420 190" width="100%" role="img" aria-label={s.t("last7")}>{rev.map((v, i) => { const h = (v / max) * 130; return <g key={i}><rect x={i * 60 + 12} y={150 - h} width="36" height={h} rx="4" fill="#0361f3" /><text x={i * 60 + 30} y={144 - h} fontSize="10" textAnchor="middle" fill="#14223f">{v ? Math.round(v / 100) / 10 + "k" : ""}</text><text x={i * 60 + 30} y="170" fontSize="10" textAnchor="middle" fill="#6b7a99">{dmy(days[i]).slice(0, 5)}</text></g>; })}</svg></div>
    <div className="card"><h3>{s.t("top")}</h3><table><tbody>{top.map((x) => <tr key={x.n}><td>{x.n}</td><td>{x.q}</td><td><b>{s.m(x.r)}</b></td></tr>)}</tbody></table>{top.length === 0 && <p className="empty">{s.t("noData")}</p>}</div></div>;
}
