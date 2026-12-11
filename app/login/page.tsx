import { login } from "@/lib/actions";
import LoginForm from "./form";
export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams; return <LoginForm action={login} error={e ?? ""} />;
}
