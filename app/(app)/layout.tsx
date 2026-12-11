import { redirect } from "next/navigation";
import Shell from "@/components/shell";
import { getSession } from "@/lib/auth";
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession(); if (!s) redirect("/login");
  return <Shell email={s.email}>{children}</Shell>;
}
