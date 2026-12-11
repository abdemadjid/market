import type { Metadata } from "next";
import { Cairo, Poppins } from "next/font/google";
import "./globals.css";
import { Providers } from "@/lib/store";
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--f1", display: "swap" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--f2", display: "swap" });
export const metadata: Metadata = { title: "Shop & Pass — Caisses en libre-service", robots: { index: false } };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="fr" className={`${poppins.variable} ${cairo.variable}`}><body><Providers>{children}</Providers></body></html>;
}
