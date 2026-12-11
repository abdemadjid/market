import { cookies } from "next/headers";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

// Compte unique. Le mot de passe n'est PAS dans le code : seul son hash scrypt l'est.
const EMAIL = (process.env.ADMIN_EMAIL ?? "admin-kenza@gmail.com").toLowerCase();
const HASH = process.env.ADMIN_PASSWORD_HASH ?? "04dfd39eef8b4d46000e81b9c52d555c:3eb9fb08a4574a9a307fbcd733bf215a3a7ef8ada15f55aad6261f83c02c9ebee10ebb1c6cfde046b2f50273c2e489129204991b3747bf824cb57ab51d3f0d3a";
const secret = () => process.env.SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-only-secret-not-for-production");
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

export const configured = () => secret().length >= 16;
export function checkLogin(email: string, password: string) {
  const [salt, hash] = HASH.split(":"), got = scryptSync(password, Buffer.from(salt, "hex"), 64), want = Buffer.from(hash, "hex");
  return timingSafeEqual(got, want) && email.trim().toLowerCase() === EMAIL; // scrypt toujours exécuté : pas de fuite de timing
}
const fails = new Map<string, { n: number; until: number }>(); // anti force brute (en mémoire)
export const isLocked = (k: string) => (fails.get(k)?.until ?? 0) > Date.now();
export function noteFail(k: string) { const f = fails.get(k) ?? { n: 0, until: 0 }; if (++f.n >= 5) { f.until = Date.now() + 300000; f.n = 0; } fails.set(k, f); }
export const clearFails = (k: string) => { fails.delete(k); };

export async function createSession(email: string, remember: boolean) {
  const age = (remember ? 30 * 24 : 8) * 3600, body = Buffer.from(JSON.stringify({ email, exp: Date.now() + age * 1000 })).toString("base64url");
  (await cookies()).set("session", `${body}.${sign(body)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: age });
}
export async function getSession(): Promise<{ email: string } | null> {
  if (!configured()) return null;
  const raw = (await cookies()).get("session")?.value; if (!raw) return null;
  const [body, sig] = raw.split("."); if (!body || !sig) return null;
  const a = Buffer.from(sig), b = Buffer.from(sign(body)); if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try { const d = JSON.parse(Buffer.from(body, "base64url").toString()); return d.exp > Date.now() && d.email === EMAIL ? { email: d.email } : null; } catch { return null; }
}
