"use client";
import { useContext } from "react";
import { UserCtx, useStore } from "@/lib/store";
export default function Utilisateurs() {
  const s = useStore(), email = useContext(UserCtx);
  return <div className="page"><h1>{s.t("users")}</h1><div className="card who"><span className="av big">A</span><div><h3>Admin</h3><table><tbody><tr><td className="mut">{s.t("email")}</td><td><b>{email}</b></td></tr><tr><td className="mut">{s.t("role")}</td><td><b>{s.t("admin")}</b></td></tr><tr><td className="mut">{s.t("status")}</td><td><span className="pill p-ok">{s.t("active")}</span></td></tr></tbody></table></div></div><p className="mut">🔒 {s.t("single")}</p></div>;
}
