// Next.js 16 : proxy.ts (ex-middleware). Barrière de première ligne ; le layout revérifie la signature de la session.
import { NextResponse, type NextRequest } from "next/server";
export function proxy(req: NextRequest) {
  if (!req.cookies.get("session")) return NextResponse.redirect(new URL("/login", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/((?!login|_next|img|icon.png|favicon.ico|logo-usaida.png).*)"] };
