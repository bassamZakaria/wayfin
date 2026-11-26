"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore, sessionActions, type AppStore } from "@wayfin/api";
import type { AuthClient, AuthUser } from "@wayfin/auth";
import { getAuthClient, getDataSource } from "@/lib/backend";

type AuthCtx = { user: AuthUser | null; client: AuthClient; ready: boolean };
const AuthContext = createContext<AuthCtx | null>(null);
export const AuthProvider = AuthContext.Provider;

export const useAuth = (): AuthCtx => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <Providers>");
  return ctx;
};

export const Providers = ({ children }: { children: ReactNode }) => {
  const storeRef = useRef<AppStore | null>(null);
  storeRef.current ??= makeStore(getDataSource());
  const store = storeRef.current;
  const client = getAuthClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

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
