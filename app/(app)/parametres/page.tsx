"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Lang } from "@/lib/i18n";
export default function Parametres() {
  const s = useStore(), [f, setF] = useState(s.data.settings);
  const exp = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(s.data)], { type: "application/json" })); a.download = `shop-pass-${new Date().toISOString().slice(0, 10)}.json`; a.click(); };
  const imp = async (file?: File) => { if (!file) return; s.toast(s.importData(await file.text()) ? s.t("saved") : s.t("importBad"), "ok"); };
  return <div className="page"><h1>{s.t("settings")}</h1>
    <form className="card grid2" onSubmit={(e) => { e.preventDefault(); s.saveSettings({ store: f.store.trim() || "Shop & Pass", city: f.city.trim(), footer: f.footer.trim() }); }}>
      <label>{s.t("store")}<input className="in" value={f.store} onChange={(e) => setF({ ...f, store: e.target.value })} maxLength={60} /></label><label>{s.t("city")}<input className="in" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} maxLength={60} /></label>
      <label className="full">{s.t("footer")}<input className="in" value={f.footer} onChange={(e) => setF({ ...f, footer: e.target.value })} maxLength={100} /></label><button className="btn">{s.t("save")}</button></form>
    <div className="card"><h3>{s.t("lang")}</h3><div className="langs inl">{(["fr", "ar", "en"] as Lang[]).map((l) => <button key={l} className={s.lang === l ? "on" : ""} onClick={() => s.setLang(l)}>{l === "fr" ? "Français" : l === "ar" ? "العربية" : "English"}</button>)}</div></div>
    <div className="card"><h3>{s.t("backup")}</h3><p className="mut">{s.t("backupNote")}</p><div className="acts"><button className="btn" onClick={exp}>⬇ {s.t("exportJson")}</button><label className="btn alt">⬆ {s.t("importJson")}<input hidden type="file" accept="application/json" onChange={(e) => imp(e.target.files?.[0])} /></label>
      <button className="btn alt" onClick={() => confirm(s.t("confirmWipe")) && s.resetDemo()}>{s.t("resetDemo")}</button><button className="btn red" onClick={() => confirm(s.t("confirmWipe")) && s.wipe()}>{s.t("wipe")}</button></div></div></div>;
}
