"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { dict, type Key, type Lang } from "./i18n";

export type Name = { fr: string; ar?: string; en?: string };
export type Product = { id: string; barcode: string; name: Name; price: number; stock: number; min: number; img: string };
export type Line = { id: string; name: string; price: number; qty: number };
export type Sale = { id: string; no: number; at: number; lines: Line[]; subtotal: number; discountPct: number; total: number; method: "cash" | "card" };
export type Receipt = { no?: number; at: number; lines: Line[]; subtotal: number; discountPct: number; total: number; method?: "cash" | "card"; provisional?: boolean };
export type Settings = { store: string; city: string; footer: string };
export type Data = { products: Product[]; sales: Sale[]; settings: Settings; nextNo: number };

const KEY = "shop-pass.v1", LKEY = "shop-pass.lang";
const mk = (id: string, barcode: string, fr: string, ar: string, en: string, price: number, stock: number, min: number, img: string): Product => ({ id, barcode, name: { fr, ar, en }, price, stock, min, img });
export const SEED: Product[] = [
  mk("p1", "6130000000011", "Pomme", "تفاح", "Apple", 120, 60, 10, "/img/pomme.png"), mk("p2", "6130000000028", "Banane", "موز", "Banana", 180, 45, 10, "/img/banane.png"),
  mk("p3", "6130000000035", "Orange", "برتقال", "Orange", 150, 50, 10, "/img/orange.png"), mk("p4", "6130000000042", "Lait UHT", "حليب طويل الأجل", "UHT Milk", 95, 30, 10, "/img/lait.png"),
  mk("p5", "6130000000059", "Eau 1.5L", "ماء 1.5 لتر", "Water 1.5L", 40, 8, 15, "/img/eau.png"), mk("p6", "6130000000066", "Pain", "خبز", "Bread", 30, 25, 10, "/img/pain.png"),
  mk("p7", "6130000000073", "Chocolat", "شوكولاتة", "Chocolate", 120, 40, 10, "/img/chocolat.png"), mk("p8", "6130000000080", "Chips", "رقائق البطاطس", "Chips", 100, 9, 12, "/img/chips.png"),
  mk("p9", "6130000000097", "Jus", "عصير", "Juice", 90, 35, 10, "/img/jus.png"), mk("p10", "6130000000103", "Détergent", "منظف", "Detergent", 450, 4, 8, "/img/detergent.png"),
];
const DEF: Settings = { store: "Supermarché El Amel", city: "Alger, Algérie", footer: "Merci de votre visite !" };
export const pname = (p: Product, l: Lang) => p.name[l] || p.name.fr;

function demoSales(products: Product[]): Sale[] {
  let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280, now = Date.now(), out: Sale[] = [];
  for (let d = 6; d >= 0; d--) for (let i = 0, n = 3 + Math.floor(rnd() * 4); i < n; i++) {
    const lines: Line[] = []; for (let k = 0, c = 1 + Math.floor(rnd() * 4); k < c; k++) { const p = products[Math.floor(rnd() * products.length)]; if (!lines.some((l) => l.id === p.id)) lines.push({ id: p.id, name: p.name.fr, price: p.price, qty: 1 + Math.floor(rnd() * 3) }); }
    const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
    out.push({ id: `d${d}-${i}`, no: 0, at: now - d * 864e5 - Math.floor(rnd() * 6 * 36e5), lines, subtotal, discountPct: 0, total: subtotal, method: rnd() < 0.7 ? "cash" : "card" });
  }
  return out.sort((a, b) => a.at - b.at).map((x, i) => ({ ...x, no: i + 1 })).reverse();
}
const valid = (d: unknown): d is Data => { const x = d as Data; return !!x && Array.isArray(x.products) && Array.isArray(x.sales) && !!x.settings && typeof x.nextNo === "number"; };

type CartItem = { id: string; qty: number };
type Ctx = {
  ready: boolean; data: Data; lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string; m: (n: number) => string;
  cart: CartItem[]; discountPct: number; setDiscountPct: (n: number) => void;
  cartInfo: { lines: { p: Product; qty: number }[]; count: number; subtotal: number; discount: number; total: number };
  add: (id: string) => void; setQty: (id: string, q: number) => void; remove: (id: string) => void; clear: () => void;
  validate: (m: "cash" | "card") => Sale | null; lastSale: Sale | null;
  saveProduct: (p: Product) => boolean; deleteProduct: (id: string) => void; adjustStock: (id: string, d: number) => void;
  saveSettings: (s: Settings) => void; importData: (raw: string) => boolean; resetDemo: () => void; wipe: () => void;
  toast: (msg: string, kind?: "ok" | "err") => void; toastMsg: { msg: string; kind: "ok" | "err" } | null; receipt: Receipt | null; printReceipt: (r: Receipt) => void;
};
const C = createContext<Ctx | null>(null);
export const UserCtx = createContext("");
export const useStore = () => { const c = useContext(C); if (!c) throw new Error("Providers manquant"); return c; };

export function Providers({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>({ products: SEED, sales: [], settings: DEF, nextNo: 1 });
  const [ready, setReady] = useState(false), [lang, setLangS] = useState<Lang>("fr"), [cart, setCart] = useState<CartItem[]>([]), [discountPct, setDisc] = useState(0);
  const [lastSale, setLast] = useState<Sale | null>(null), [toastMsg, setToast] = useState<Ctx["toastMsg"]>(null), [receipt, setReceipt] = useState<Receipt | null>(null);
  const t = useCallback((k: Key) => dict[lang][k] ?? dict.fr[k], [lang]);
  const toast = useCallback((msg: string, kind: "ok" | "err" = "ok") => { setToast({ msg, kind }); setTimeout(() => setToast(null), 2600); }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const d = JSON.parse(raw); if (valid(d)) setData(d); }
      else { const sales = demoSales(SEED); setData({ products: SEED, sales, settings: DEF, nextNo: sales.length + 1 }); }
      const l = localStorage.getItem(LKEY); if (l === "fr" || l === "ar" || l === "en") setLangS(l);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (!ready) return; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { toast("Stockage plein / storage full", "err"); } }, [data, ready, toast]);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; }, [lang]);

  const setLang = (l: Lang) => { setLangS(l); try { localStorage.setItem(LKEY, l); } catch {} };
  const m = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} ${t("cur")}`;
  const pct = Math.min(100, Math.max(0, Math.round(discountPct) || 0));
  const cartInfo = useMemo(() => {
    const lines = cart.map((c) => ({ p: data.products.find((x) => x.id === c.id)!, qty: c.qty })).filter((l) => l.p);
    const subtotal = lines.reduce((a, l) => a + l.p.price * l.qty, 0), discount = Math.round((subtotal * pct) / 100);
    return { lines, count: lines.reduce((a, l) => a + l.qty, 0), subtotal, discount, total: subtotal - discount };
  }, [cart, data.products, pct]);

  const add = (id: string) => { const p = data.products.find((x) => x.id === id); if (!p) return; const q = cart.find((c) => c.id === id)?.qty ?? 0; if (q + 1 > p.stock) return toast(t("lowStock"), "err"); setCart(q ? cart.map((c) => (c.id === id ? { ...c, qty: q + 1 } : c)) : [...cart, { id, qty: 1 }]); };
  const setQty = (id: string, q: number) => { const p = data.products.find((x) => x.id === id); if (!p) return; if (q <= 0) return setCart(cart.filter((c) => c.id !== id)); if (q > p.stock) return toast(t("lowStock"), "err"); setCart(cart.map((c) => (c.id === id ? { ...c, qty: q } : c))); };
  const clear = () => { setCart([]); setDisc(0); };
  const validate = (method: "cash" | "card") => {
    if (!cartInfo.lines.length) return null;
    if (cartInfo.lines.some((l) => l.qty > l.p.stock)) { toast(t("lowStock"), "err"); return null; }
    const sale: Sale = { id: `s${Date.now()}`, no: data.nextNo, at: Date.now(), lines: cartInfo.lines.map((l) => ({ id: l.p.id, name: l.p.name.fr, price: l.p.price, qty: l.qty })), subtotal: cartInfo.subtotal, discountPct: pct, total: cartInfo.total, method };
    setData((d) => ({ ...d, nextNo: d.nextNo + 1, sales: [sale, ...d.sales], products: d.products.map((p) => { const l = sale.lines.find((x) => x.id === p.id); return l ? { ...p, stock: p.stock - l.qty } : p; }) }));
    setLast(sale); clear(); toast(t("saleOk")); return sale;
  };
  const saveProduct = (p: Product) => {
    if (data.products.some((x) => x.barcode === p.barcode && x.id !== p.id)) { toast(t("dupBarcode"), "err"); return false; }
    setData((d) => ({ ...d, products: d.products.some((x) => x.id === p.id) ? d.products.map((x) => (x.id === p.id ? p : x)) : [...d.products, p] })); toast(t("saved")); return true;
  };
  const value: Ctx = {
    ready, data, lang, setLang, t, m, cart, discountPct: pct, setDiscountPct: setDisc, cartInfo, add, setQty, remove: (id) => setCart(cart.filter((c) => c.id !== id)), clear, validate, lastSale, saveProduct,
    deleteProduct: (id) => { setData((d) => ({ ...d, products: d.products.filter((p) => p.id !== id) })); setCart(cart.filter((c) => c.id !== id)); },
    adjustStock: (id, dlt) => setData((d) => ({ ...d, products: d.products.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + dlt) } : p)) })),
    saveSettings: (s) => { setData((d) => ({ ...d, settings: s })); toast(t("saved")); },
    importData: (raw) => { try { const d = JSON.parse(raw); if (!valid(d)) throw 0; setData(d); setCart([]); return true; } catch { return false; } },
    resetDemo: () => { const sales = demoSales(SEED); setData({ products: SEED, sales, settings: data.settings, nextNo: sales.length + 1 }); setCart([]); },
    wipe: () => { setData({ products: [], sales: [], settings: data.settings, nextNo: 1 }); setCart([]); },
    toast, toastMsg, receipt, printReceipt: (r) => { setReceipt(r); setTimeout(() => window.print(), 80); },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useStats() {
  const { data } = useStore();
  return useMemo(() => {
    const day = (o: number) => { const s = new Date(); s.setHours(0, 0, 0, 0); const a = s.getTime() - o * 864e5; return data.sales.filter((x) => x.at >= a && x.at < a + 864e5); };
    const sum = (a: Sale[], f: (s: Sale) => number) => a.reduce((x, s) => x + f(s), 0), units = (a: Sale[]) => sum(a, (s) => s.lines.reduce((q, l) => q + l.qty, 0));
    const td = day(0), yd = day(1), sold: Record<string, number> = {}; data.sales.forEach((s) => s.lines.forEach((l) => (sold[l.id] = (sold[l.id] ?? 0) + l.qty)));
    return { todayN: td.length, todayRev: sum(td, (s) => s.total), todayUnits: units(td), yN: yd.length, yRev: sum(yd, (s) => s.total), yUnits: units(yd),
      alerts: data.products.filter((p) => p.stock <= p.min).length, popular: [...data.products].sort((a, b) => (sold[b.id] ?? 0) - (sold[a.id] ?? 0)), sold, last: data.sales[0] ?? null };
  }, [data]);
}
export const trend = (a: number, b: number) => (b > 0 ? Math.round(((a - b) / b) * 100) : null);
export const dmy = (t: number) => new Date(t).toLocaleDateString("fr-FR");
export const hm = (t: number) => new Date(t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
