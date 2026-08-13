import { redirect } from "next/navigation";
import Link from "next/link";
import { getAdminOrNull } from "@/lib/supabase/auth";
import { LoginForm } from "@/components/login-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getAdminOrNull()) redirect("/admin");
  const { error } = await searchParams;
  return <main className="login-page"><section className="login-card"><Link className="wordmark" href="/">bueno<span>.</span></Link><p className="eyebrow">Administration</p><h1>Welcome back.</h1><p>Sign in to manage Bueno&apos;s work and guest stories.</p>{error ? <p className="admin-message admin-message--error" role="alert">{error}</p> : null}<LoginForm /></section></main>;
}
