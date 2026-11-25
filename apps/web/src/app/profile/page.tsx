"use client";

import Link from "next/link";
import { useAppSelector } from "@wayfin/api";
import { useAuth } from "@/components/Providers";

const Row = ({ href, label, value }: { href: string; label: string; value?: string }) => (
  <li><Link href={href} className="flex items-center justify-between px-4 py-3 text-sm hover:bg-canvas"><span>{label}</span><span className="text-ink-muted">{value} ›</span></Link></li>
);

export default function ProfilePage() {
  const { user, client } = useAuth();
  const plan = useAppSelector((s) => s.session.plan);
  if (!user || user.isAnonymous) {
    return (
      <div className="mt-10 text-center">
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="mt-2 text-sm text-ink-muted">Sign in to see member prices and keep your trips in one place.</p>
        <Link href="/welcome" className="mt-4 inline-block rounded-full bg-brand px-6 py-2 font-semibold text-white">Sign in</Link>
      </div>
    );
  }
  const initials = (user.displayName ?? user.email ?? "?").split(/\s|@/).map((s) => s[0]).slice(0, 2).join("").toUpperCase();
  return (
    <>
      <div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft font-semibold text-brand-dark">{initials}</span><h1 className="text-xl font-semibold">{user.displayName ?? user.email}</h1></div>
      {[
        ["Account & membership", [["#", "Personal details", user.email], ["/membership", "Membership", plan === "free" ? "Free plan" : plan], ["#", "Payment methods"]]],
        ["Preferences", [["#", "Currency", "USD"]]],
        ["Privacy & legal", [["#", "Privacy and data"], ["#", "Legal"]]],
        ["Information", [["#", "About Wayfin"]]],
      ].map(([title, rows]) => (
        <section key={title as string} className="mt-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">{title as string}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-[22px] bg-surface shadow-sm">
            {(rows as string[][]).map(([href, label, value]) => <Row key={label} href={href!} label={label!} value={value} />)}
          </ul>
        </section>
      ))}
      <button type="button" onClick={() => client.signOut()} className="mt-6 w-full rounded-full bg-danger/10 py-3 text-sm font-semibold text-danger">Sign out</button>
      <p className="mt-2 text-center text-xs text-ink-muted">v0.1.0</p>
    </>
  );
}
