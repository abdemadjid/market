"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Ico, type IconName } from "./icons";
import { logout } from "@/lib/actions";
import { dmy, hm, UserCtx, useStats, useStore } from "@/lib/store";
import type { Key, Lang } from "@/lib/i18n";

const NAV: [string, IconName, Key][] = [["/", "home", "home"], ["/caisse", "cart", "pos"], ["/produits", "box", "products"], ["/stock", "box", "stock"], ["/ventes", "chart", "sales"], ["/rapports", "pie", "reports"], ["/utilisateurs", "users", "users"], ["/parametres", "gear", "settings"], ["/a-propos", "info", "about"]];
const LANGS: [Lang, string][] = [["fr", "FR"], ["ar", "عربي"], ["en", "EN"]];

function Receipt() {
  const s = useStore(), r = s.receipt; if (!r) return null; const st = s.data.settings;
  return <div className="receipt"><b>{st.store}</b><div>{st.city}</div><div>{dmy(r.at)} {hm(r.at)}{r.no ? ` · N° ${r.no}` : ""}</div>{r.provisional && <div>*** {s.t("provisional")} ***</div>}<hr />
    {r.lines.map((l, i) => <div key={i} className="rl"><span>{l.qty} x {l.name}</span><span>{l.price * l.qty}</span></div>)}<hr />
    {r.discountPct > 0 && <div className="rl"><span>{s.t("discount")} {r.discountPct}%</span><span>-{r.subtotal - r.total}</span></div>}<div className="rl"><b>{s.t("total")}</b><b>{r.total} {s.t("cur")}</b></div><hr /><div>{st.footer}</div></div>;
}
function Status() {
  const s = useStore(), st = useStats(), [now, setNow] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(i); }, []);
  return <footer className="status"><span><Ico n="chart" size={16} /> {s.t("lastSale")} : {st.last ? <>{dmy(st.last.at)} {s.t("at")} {hm(st.last.at)} - {s.t("total")} {s.m(st.last.total)}</> : s.t("noSale")}</span>
    <span className="sr"><span><Ico n="clock" size={16} /> {now.toLocaleTimeString("fr-FR")}</span><span><Ico n="cal" size={16} /> {dmy(now.getTime())}</span><span className="sec"><Ico n="shield" size={16} /> {s.t("secure")}</span></span></footer>;
}
export default function Shell({ email, children }: { email: string; children: ReactNode }) {
  const s = useStore(), path = usePathname(), st = s.data.settings;
  if (!s.ready) return <div className="splash"><img src="/img/logo.png" alt="" /></div>;
  const act = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <UserCtx.Provider value={email}>
      <div className="shell">
        <aside className="side"><div className="brand"><img src="/img/logo.png" alt="Shop & Pass" /><b>Shop <i>&</i> Pass</b><small>{s.t("tagline")}</small></div>
          <nav>{NAV.map(([h, i, k]) => <Link key={h} href={h} className={act(h) ? "on" : ""}><Ico n={i} size={22} />{s.t(k)}</Link>)}</nav>
          <form action={logout}><button className="logout"><Ico n="logout" size={18} /> {s.t("logout")}</button></form>
          <div className="off"><Ico n="shield" size={28} /><div><b>{s.t("offline")}</b><small>{s.t("offlineSub")}</small></div></div></aside>
        <div className="main">
          <header className="top"><div className="shop"><span className="shop-i"><Ico n="store" size={32} /></span><div><b>{st.store}</b><small>{st.city} <i className="dot" /></small></div></div>
            <div className="topr"><div className="langs">{LANGS.map(([l, n]) => <button key={l} className={s.lang === l ? "on" : ""} onClick={() => s.setLang(l)}>{s.lang === l && l !== "ar" ? "🌐 " : ""}{n}</button>)}</div>
              <span className="vsep" /><div className="user"><span className="av">A</span><div><b>Admin</b><small>{s.t("admin")}</small></div></div></div></header>
          <main className="content">{children}</main><Status />
        </div>
        {s.toastMsg && <div className={"toast " + s.toastMsg.kind} role="status">{s.toastMsg.msg}</div>}
        <Receipt />
      </div>
    </UserCtx.Provider>
  );
}
