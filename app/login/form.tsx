"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Lang } from "@/lib/i18n";
const L: [Lang, string][] = [["fr", "Français"], ["ar", "العربية"], ["en", "English"]];
export default function LoginForm({ action, error }: { action: (f: FormData) => void; error: string }) {
  const s = useStore(), [show, setShow] = useState(false), err = error === "1" ? s.t("l_bad") : error === "2" ? s.t("l_lock") : error === "3" ? s.t("l_cfg") : "";
  return (
    <div className="lg"><img src="/img/logo.png" alt="" className="lg-logo" /><h1>Shop <i>&</i> Pass</h1><p className="lg-tag">{s.t("tagline")}</p>
      <form action={action} className="lg-card"><h2>{s.t("l_welcome")}</h2>
        <label>{s.t("l_email")}<input name="email" type="email" autoComplete="username" required autoFocus maxLength={120} /></label>
        <label>{s.t("l_pass")}<span className="pw"><input name="password" type={show ? "text" : "password"} autoComplete="current-password" required maxLength={200} /><button type="button" onClick={() => setShow(!show)} aria-label="👁">{show ? "🙈" : "👁️"}</button></span></label>
        <label className="rem"><input type="checkbox" name="remember" /> {s.t("l_rem")}</label>{err && <div className="err" role="alert">{err}</div>}
        <button className="lg-btn">{s.t("l_btn")} →</button></form>
      <div className="lg-langs">{L.map(([l, n]) => <button key={l} className={s.lang === l ? "on" : ""} onClick={() => s.setLang(l)}>{n}</button>)}</div><small className="lg-note">{s.t("l_note")}</small></div>
  );
}
