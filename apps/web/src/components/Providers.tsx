"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore, sessionActions, type AppStore } from "@wayfin/api";
import type { AuthClient, AuthUser } from "@wayfin/auth";
import { Plan } from "@wayfin/types";
import { getAuthClient, getDataSource } from "@/lib/backend";

type AuthCtx = { user: AuthUser | null; client: AuthClient; ready: boolean };
const AuthContext = createContext<AuthCtx | null>(null);
export const AuthProvider = AuthContext.Provider;
const PLAN_KEY = "wayfin:plan";

export const useAuth = (): AuthCtx => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <Providers>");
  return ctx;
};

const readPlan = (): Plan => {
  try {
    const p = Plan.safeParse(window.localStorage.getItem(PLAN_KEY));
    return p.success ? p.data : Plan.enum.free;
  } catch {
    return Plan.enum.free;
  }
};

export const Providers = ({ children }: { children: ReactNode }) => {
  const storeRef = useRef<AppStore | null>(null);
  storeRef.current ??= makeStore(getDataSource());
  const store = storeRef.current;
  const client = getAuthClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    store.dispatch(sessionActions.setPlan(readPlan()));
    let last = store.getState().session.plan;
    return store.subscribe(() => {
      const plan = store.getState().session.plan;
      if (plan === last) return;
      last = plan;
      try {
        window.localStorage.setItem(PLAN_KEY, plan);
      } catch {
        return;
      }
    });
  }, [store]);

  useEffect(
    () =>
      client.onChange((u) => {
        setUser(u);
        setReady(true);
        if (u) store.dispatch(sessionActions.signedIn({ uid: u.uid, displayName: u.displayName }));
        else store.dispatch(sessionActions.signedOut());
      }),
    [client, store],
  );

  return (
    <Provider store={store}>
      <AuthContext.Provider value={{ user, client, ready }}>{children}</AuthContext.Provider>
    </Provider>
  );
};
