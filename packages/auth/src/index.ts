import type { FirebaseApp } from "firebase/app";
import {
  GoogleAuthProvider, OAuthProvider, createUserWithEmailAndPassword, getAuth, onAuthStateChanged,
  signInAnonymously, signInWithEmailAndPassword, signInWithPopup, signOut, type Auth,
} from "firebase/auth";

export type AuthUser = { uid: string; email?: string; displayName?: string; isAnonymous: boolean; isAdmin: boolean };

/**
 * Provider-agnostic auth. Apps depend on this interface only, so moving from Firebase to Auth0
 * (OIDC) means writing one more adapter, not touching screens.
 */
export interface AuthClient {
  onChange(cb: (user: AuthUser | null) => void): () => void;
  continueAsGuest(): Promise<AuthUser>;
  signInWithEmail(email: string, password: string): Promise<AuthUser>;
  signUpWithEmail(email: string, password: string): Promise<AuthUser>;
  /** Web popups. Native apps use expo-auth-session and pass the credential to Firebase. */
  signInWithGoogle(): Promise<AuthUser>;
  signInWithApple(): Promise<AuthUser>;
  signOut(): Promise<void>;
}

export const createFirebaseAuthClient = (app: FirebaseApp, auth: Auth = getAuth(app)): AuthClient => {
  const map = async (u: NonNullable<Auth["currentUser"]>): Promise<AuthUser> => {
    const token = await u.getIdTokenResult();
    return {
      uid: u.uid, email: u.email ?? undefined, displayName: u.displayName ?? undefined,
      isAnonymous: u.isAnonymous, isAdmin: token.claims.admin === true,
    };
  };
  return {
    onChange: (cb) => onAuthStateChanged(auth, (u) => { void (u ? map(u).then(cb) : cb(null)); }),
    continueAsGuest: async () => map((await signInAnonymously(auth)).user),
    signInWithEmail: async (e, p) => map((await signInWithEmailAndPassword(auth, e, p)).user),
    signUpWithEmail: async (e, p) => map((await createUserWithEmailAndPassword(auth, e, p)).user),
    signInWithGoogle: async () => map((await signInWithPopup(auth, new GoogleAuthProvider())).user),
    signInWithApple: async () => map((await signInWithPopup(auth, new OAuthProvider("apple.com"))).user),
    signOut: () => signOut(auth),
  };
};

/** No-backend auth for demos, tests and preview deploys without Firebase keys. */
type AuthStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const AUTH_KEY = "wayfin:auth";

const readUser = (storage?: AuthStorage): AuthUser | null => {
  try {
    const raw = storage?.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
};

export const createMockAuthClient = (opts: { admin?: boolean; storage?: AuthStorage } = {}): AuthClient => {
  let user: AuthUser | null = readUser(opts.storage);
  const subs = new Set<(u: AuthUser | null) => void>();
  const save = (u: AuthUser | null) => {
    try {
      if (u) opts.storage?.setItem(AUTH_KEY, JSON.stringify(u));
      else opts.storage?.removeItem(AUTH_KEY);
    } catch {
      return;
    }
  };
  const set = (u: AuthUser | null) => { user = u; save(u); subs.forEach((s) => s(u)); return u; };
  const fake = (email?: string, name?: string): AuthUser => ({
    uid: `mock-${(email ?? "guest").replace(/\W/g, "")}`, email, displayName: name ?? email?.split("@")[0],
    isAnonymous: !email, isAdmin: opts.admin ?? false,
  });
  return {
    onChange: (cb) => { subs.add(cb); cb(user); return () => subs.delete(cb); },
    continueAsGuest: async () => set(fake())!,
    signInWithEmail: async (e) => set(fake(e))!,
    signUpWithEmail: async (e) => set(fake(e))!,
    signInWithGoogle: async () => set(fake("demo.google@wayfin.app", "Demo Traveller"))!,
    signInWithApple: async () => set(fake("demo.apple@wayfin.app", "Demo Traveller"))!,
    signOut: async () => { set(null); },
  };
};
