"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "@wayfin/api";
import type { AuthUser } from "@wayfin/auth";
import { backendMode, getAuthClient, getDataSource } from "@/lib/backend";

const NAV = [["/", "Dashboard"], ["/hotels", "Hotels"], ["/bookings", "Bookings"]] as const;

export const Shell = ({ children }: { children: ReactNode }) => {
  const store = useRef<AppStore | null>(null);
  store.current ??= makeStore(getDataSource());
  const path = usePathname();
  const client = getAuthClient();
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  useEffect(() => client.onChange(setUser), [client]);

  if (user === undefined) return <p className="p-8">Loading…</p>;
  if (!user || !user.isAdmin) return (
    <form className="mx-auto mt-24 max-w-sm space-y-3 rounded-2xl bg-surface p-6 shadow" onSubmit={(e) => { e.preventDefault(); void client.signInWithEmail(email, password); }}>
      <h1 className="text-xl font-semibold">Wayfin back office</h1>
      {user && !user.isAdmin && <p role="alert" className="text-sm text-danger">This account is not an admin.</p>}
      <input aria-label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-xl border border-line px-3 py-2" />
      <input aria-label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-xl border border-line px-3 py-2" />
      <button className="w-full rounded-full bg-brand py-2 font-semibold text-white">Sign in</button>
      {backendMode === "mock" && <p className="text-xs text-ink-muted">Mock mode: any email signs you in as admin.</p>}
    </form>
  );

  return (
    <Provider store={store.current}>
      <div className="flex min-h-dvh">
        <aside className="sticky top-0 flex h-dvh w-56 shrink-0 flex-col border-r border-line bg-surface p-4">
          <p className="mb-6 font-bold text-brand-dark">Wayfin admin</p>
          <nav aria-label="Admin"><ul className="space-y-1">{NAV.map(([href, label]) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return <li key={href}><Link href={href} aria-current={active ? "page" : undefined} className={`block rounded-lg px-3 py-2 text-sm ${active ? "bg-brand-soft font-semibold text-brand-dark" : "hover:bg-canvas"}`}>{label}</Link></li>;
          })}</ul></nav>
          <div className="mt-auto pt-8">
            <button onClick={() => client.signOut()} className="text-sm text-ink-muted underline">Sign out</button>
            <p className="mt-2 text-xs text-ink-muted">Backend: {backendMode}</p>
          </div>
        </aside>
        <main className="flex-1 p-8">{children}</main>
      </div>
    </Provider>
  );
};
