"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Finn } from "@/components/Finn";
import { useAuth } from "@/components/Providers";

export default function WelcomePage() {
  const { client } = useAuth();
  const router = useRouter();
  const [agree, setAgree] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const go = (fn: () => Promise<unknown>) => async () => {
    setError(undefined);
    try { await fn(); router.push("/onboarding"); } catch (e) { setError(e instanceof Error ? e.message : "Sign-in failed"); }
  };
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 pt-8 text-center">
      <Finn size={140} />
      <h1 className="text-3xl font-bold text-brand-dark">Wayfin</h1>
      <p className="mb-4 font-medium">Better hotel prices for members.</p>
      <button disabled={!agree} onClick={go(() => client.signInWithApple())} className="w-full rounded-full border border-ink py-3 font-semibold disabled:opacity-40"> Continue with Apple</button>
      <button disabled={!agree} onClick={go(() => client.signInWithGoogle())} className="w-full rounded-full border border-ink py-3 font-semibold disabled:opacity-40">G Continue with Google</button>
      <p className="text-xs text-ink-muted">or</p>
      <form className="w-full space-y-2" onSubmit={(e) => { e.preventDefault(); void go(() => client.signInWithEmail(email, password).catch(() => client.signUpWithEmail(email, password)))(); }}>
        <input type="email" required aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-line px-3 py-2" />
        <input type="password" required minLength={6} aria-label="Password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-line px-3 py-2" />
        <button disabled={!agree} className="w-full rounded-full bg-brand py-3 font-semibold text-white disabled:opacity-40">Continue with Email</button>
      </form>
      <label className="flex items-center gap-2 text-xs text-ink-muted"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="accent-brand" />I agree to the terms of use and privacy policy</label>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button onClick={go(() => client.continueAsGuest())} className="text-sm text-ink-muted underline">Continue as guest</button>
      <Link href="/" className="sr-only">Home</Link>
    </div>
  );
}
