"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function LoginForm() { const [error, setError] = useState(""); const [pending, setPending] = useState(false); const router = useRouter();
  async function submit(form: FormData) { setPending(true); setError(""); const supabase = createSupabaseBrowserClient(); if (!supabase) { setError("Login is not configured."); setPending(false); return; } const { error: loginError } = await supabase.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) }); if (loginError) { setError("Unable to sign in with those details."); setPending(false); return; } router.replace("/admin"); router.refresh(); }
  return <form className="admin-form login-form" action={submit}><label>Email <input name="email" type="email" autoComplete="email" required /></label><label>Password <input name="password" type="password" autoComplete="current-password" required /></label>{error ? <p className="admin-message admin-message--error" role="alert">{error}</p> : null}<button className="admin-button" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button></form>;
}
