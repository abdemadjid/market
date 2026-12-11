"use client";
import { useState } from "react";
import { Ico } from "@/components/icons";
import { Img } from "@/components/product-card";
import { pname, useStore, type Product } from "@/lib/store";

function toDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => { const r = new FileReader(); r.onerror = rej; r.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => {
    const k = Math.min(1, 220 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/png")); }; im.src = String(r.result); }; r.readAsDataURL(file); });
}
export default function Produits() {
  const s = useStore(), [q, setQ] = useState(""), [ed, setEd] = useState<Product | null>(null), [isNew, setNew] = useState(false), k = q.trim().toLowerCase();
  const list = s.data.products.filter((p) => !k || p.barcode.includes(k) || Object.values(p.name).some((n) => n?.toLowerCase().includes(k)));
  const open = (p?: Product) => { setNew(!p); setEd(p ?? { id: "p" + Date.now(), barcode: "613" + String(Date.now()).slice(-10), name: { fr: "", ar: "", en: "" }, price: 0, stock: 0, min: 10, img: "" }); };
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (ed && ed.name.fr.trim() && s.saveProduct({ ...ed, price: Math.max(0, Number(ed.price) || 0), stock: Math.max(0, Math.trunc(Number(ed.stock) || 0)), min: Math.max(0, Math.trunc(Number(ed.min) || 0)) })) setEd(null); };
  const set = (patch: Partial<Product>) => ed && setEd({ ...ed, ...patch });
  return <div className="page"><div className="bar"><h1>{s.t("products")} ({list.length})</h1><div className="bar-r"><input className="in" value={q} onChange={(e) => setQ(e.target.value)} placeholder={s.t("search")} aria-label={s.t("search")} /><button className="btn" onClick={() => open()}>＋ {s.t("add")}</button></div></div>
    <div className="card"><table><thead><tr><th></th><th>{s.t("name")}</th><th>{s.t("barcode")}</th><th>{s.t("price")}</th><th>{s.t("stock")}</th><th></th></tr></thead><tbody>
      {list.map((p) => <tr key={p.id}><td className="tdimg"><Img p={p} /></td><td><b>{pname(p, s.lang)}</b></td><td>{p.barcode}</td><td>{s.m(p.price)}</td><td><span className={"pill " + (p.stock <= 0 ? "p-out" : p.stock <= p.min ? "p-low" : "p-ok")}>{p.stock}</span></td>
        <td className="acts"><button className="btn alt" onClick={() => open(p)} aria-label={s.t("edit")}><Ico n="edit" size={16} /></button><button className="btn red" aria-label={s.t("del")} onClick={() => confirm(s.t("confirmDel")) && s.deleteProduct(p.id)}><Ico n="trash" size={16} /></button></td></tr>)}</tbody></table>
      {list.length === 0 && <p className="empty">{s.t("noData")}</p>}</div>
    {ed && <div className="modal" onClick={() => setEd(null)}><form onClick={(e) => e.stopPropagation()} onSubmit={submit}><h2>{isNew ? s.t("newProduct") : s.t("edit")}</h2>
      <label>{s.t("name")} (FR)<input className="in" required value={ed.name.fr} onChange={(e) => set({ name: { ...ed.name, fr: e.target.value } })} maxLength={80} /></label>
      <label>{s.t("nameAr")}<input className="in" dir="rtl" value={ed.name.ar ?? ""} onChange={(e) => set({ name: { ...ed.name, ar: e.target.value } })} maxLength={80} /></label>
      <label>{s.t("nameEn")}<input className="in" value={ed.name.en ?? ""} onChange={(e) => set({ name: { ...ed.name, en: e.target.value } })} maxLength={80} /></label>
      <label>{s.t("barcode")}<input className="in" required value={ed.barcode} onChange={(e) => set({ barcode: e.target.value.trim() })} maxLength={20} /></label>
      <div className="g3"><label>{s.t("price")}<input className="in" type="number" min={0} value={ed.price} onChange={(e) => set({ price: Number(e.target.value) })} /></label><label>{s.t("stock")}<input className="in" type="number" min={0} value={ed.stock} onChange={(e) => set({ stock: Number(e.target.value) })} /></label><label>{s.t("min")}<input className="in" type="number" min={0} value={ed.min} onChange={(e) => set({ min: Number(e.target.value) })} /></label></div>
      <label>{s.t("image")}<input className="in" type="file" accept="image/png,image/jpeg,image/webp" onChange={async (e) => { const f = e.target.files?.[0]; if (f && f.size < 4e6) set({ img: await toDataUrl(f) }); }} /></label>{ed.img && <div className="tdimg big"><Img p={ed} /></div>}
      <div className="acts"><button type="button" className="btn alt" onClick={() => setEd(null)}>{s.t("cancel")}</button><button className="btn">{s.t("save")}</button></div></form></div>}</div>;
}
