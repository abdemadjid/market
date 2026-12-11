"use client";
import { Ico } from "./icons";
import { pname, useStore, type Product } from "@/lib/store";
export function Img({ p }: { p: Product }) { return p.img ? <img src={p.img} alt="" loading="lazy" /> : <span className="noimg">📦</span>; }
export function ProductCard({ p }: { p: Product }) {
  const s = useStore(), out = p.stock <= 0;
  return <div className={"pc" + (out ? " out" : "")} onClick={() => !out && s.add(p.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && !out && s.add(p.id)} aria-label={`${s.t("add")} ${pname(p, s.lang)}`}>
    <div className="pimg"><Img p={p} /></div><div className="pn">{pname(p, s.lang)}</div><div className="pp">{s.m(p.price)}</div><span className="padd"><Ico n="plus" size={24} /></span></div>;
}
