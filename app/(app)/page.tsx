"use client";
import Link from "next/link";
import CartPanel from "@/components/cart-panel";
import { Ico, type IconName } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { trend, useStats, useStore } from "@/lib/store";
export default function Home() {
  const s = useStore(), st = useStats(), arrow = s.lang === "ar" ? "←" : "→";
  const T = (n: number, o: number) => { const r = trend(n, o); return r === null ? "" : `${r >= 0 ? "↑ +" : "↓ "}${r}%`; };
  const k: [string, IconName, string, string, string][] = [["k-blue", "bag", s.t("kSales"), String(st.todayN), T(st.todayN, st.yN)], ["k-green", "cash", s.t("kRev"), s.m(st.todayRev), T(st.todayRev, st.yRev)],
    ["k-purple", "box", s.t("kSold"), String(st.todayUnits), T(st.todayUnits, st.yUnits)], ["k-orange", "warn", s.t("kAlerts"), String(st.alerts), s.t("unitProducts")]];
  return <>
    <div className="kpis">{k.map(([c, i, l, v, x]) => <div key={l} className={"kpi " + c}><span className="kico"><Ico n={i} size={30} /></span><div><small>{l}</small><b>{v}</b><em>{x}</em></div></div>)}</div>
    <div className="home"><div><div className="banner"><img src="/img/banner.jpg" alt="Shop & Pass" /></div>
      <section className="pop"><div className="ph"><h3><Ico n="grid" size={20} /> {s.t("popular")}</h3><Link href="/produits">{s.t("seeAll")} {arrow}</Link></div>
        <div className="pgrid">{st.popular.slice(0, 10).map((p) => <ProductCard key={p.id} p={p} />)}</div></section></div><CartPanel /></div></>;
}
