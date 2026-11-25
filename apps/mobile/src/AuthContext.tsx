import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { sessionActions, useAppDispatch } from "@wayfin/api";
import type { AuthClient, AuthUser } from "@wayfin/auth";
import { getAuthClient } from "./backend";

const Ctx = createContext<{ user: AuthUser | null; client: AuthClient } | null>(null);
export const useAuth = () => { const c = useContext(Ctx); if (!c) throw new Error("useAuth outside provider"); return c; };

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const client = getAuthClient();
  const dispatch = useAppDispatch();
  const [user, setUser] = useState<AuthUser | null>(null);
  useEffect(() => client.onChange((u) => {
    setUser(u);
    dispatch(u ? sessionActions.signedIn({ uid: u.uid, displayName: u.displayName }) : sessionActions.signedOut());
  }), [client, dispatch]);
  return <Ctx.Provider value={{ user, client }}>{children}</Ctx.Provider>;
};
