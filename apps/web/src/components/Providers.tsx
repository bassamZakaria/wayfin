"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore, sessionActions, useAppDispatch, useMyProfileQuery, useSignInMutation, useSignOutMutation, type AppStore } from "@wayfin/api";
import type { AuthClient, AuthUser } from "@wayfin/auth";
import type { UserProfile } from "@wayfin/types";
import { BackendMode, backendMode, getDataSource, getFirebaseAuthClient } from "@/lib/backend";

export type AuthActions = Omit<AuthClient, "onChange">;
type AuthCtx = { user: AuthUser | null; client: AuthActions; ready: boolean };
const AuthContext = createContext<AuthCtx | null>(null);
export const AuthProvider = AuthContext.Provider;

export const useAuth = (): AuthCtx => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <Providers>");
  return ctx;
};

const GUEST: AuthUser = { uid: "guest", isAnonymous: true, isAdmin: false };
const DEMO_NAME = "Demo Traveller";
const DEMO_GOOGLE = "demo.google@wayfin.app";
const DEMO_APPLE = "demo.apple@wayfin.app";

const toUser = (p: UserProfile): AuthUser => ({ uid: p.uid, email: p.email, displayName: p.fullName, isAnonymous: false, isAdmin: false });

const ApiAuth = ({ children }: { children: ReactNode }) => {
  const { data: profile, isLoading } = useMyProfileQuery();
  const [signIn] = useSignInMutation();
  const [signOut] = useSignOutMutation();
  const client = useMemo<AuthActions>(() => {
    const as = async (email: string, name?: string) => toUser(await signIn({ email, name }).unwrap());
    return {
      continueAsGuest: async () => GUEST,
      signInWithEmail: (email) => as(email),
      signUpWithEmail: (email) => as(email),
      signInWithGoogle: () => as(DEMO_GOOGLE, DEMO_NAME),
      signInWithApple: () => as(DEMO_APPLE, DEMO_NAME),
      signOut: async () => { await signOut().unwrap(); },
    };
  }, [signIn, signOut]);
  const user = useMemo(() => (profile ? toUser(profile) : null), [profile]);
  return <AuthContext.Provider value={{ user, client, ready: !isLoading }}>{children}</AuthContext.Provider>;
};

// shortcut: Firebase sign-in does not open an API session, so bookings and profile need a verified-token sign-in endpoint before Firebase mode works end to end
const FirebaseAuth = ({ children }: { children: ReactNode }) => {
  const dispatch = useAppDispatch();
  const client = getFirebaseAuthClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(
    () =>
      client.onChange((u) => {
        setUser(u);
        setReady(true);
        if (u) dispatch(sessionActions.signedIn({ uid: u.uid, displayName: u.displayName }));
        else dispatch(sessionActions.signedOut());
      }),
    [client, dispatch],
  );

  return <AuthContext.Provider value={{ user, client, ready }}>{children}</AuthContext.Provider>;
};

export const Providers = ({ children }: { children: ReactNode }) => {
  const storeRef = useRef<AppStore | null>(null);
  storeRef.current ??= makeStore(getDataSource());
  return (
    <Provider store={storeRef.current}>
      {backendMode === BackendMode.Firebase ? <FirebaseAuth>{children}</FirebaseAuth> : <ApiAuth>{children}</ApiAuth>}
    </Provider>
  );
};
