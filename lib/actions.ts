"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkLogin, clearFails, configured, createSession, isLocked, noteFail } from "./auth";

export async function login(f: FormData) {
  const email = String(f.get("email") ?? "").trim().toLowerCase().slice(0, 120), pw = String(f.get("password") ?? "").slice(0, 200);
  if (!configured()) redirect("/login?e=3");
  if (isLocked(email)) redirect("/login?e=2");
  if (!checkLogin(email, pw)) { noteFail(email); redirect("/login?e=1"); }
  clearFails(email); await createSession(email, f.get("remember") === "on"); redirect("/");
}
export async function logout() { (await cookies()).delete("session"); redirect("/login"); }
