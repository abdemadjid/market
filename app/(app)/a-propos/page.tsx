"use client";
import { useStore } from "@/lib/store";
export default function Apropos() {
  const s = useStore();
  return <div className="page"><div className="about"><img src="/img/logo.png" alt="" /><h1>Shop &amp; Pass</h1><p>{s.t("tagline")}</p><small>{s.t("version")} 1.0.0</small></div>
    <div className="card"><p>{s.t("aboutText")}</p></div><div className="card uni"><span className="logo-pill"><img src="/logo-usaida.png" alt="Université de Saïda" /></span><div><b>{s.t("univ")}</b><br /><span className="mut">{s.t("project")}</span></div></div></div>;
}
