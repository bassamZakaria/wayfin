import { SessionToken } from "@wayfin/types";

export const API_PORT = 4100;
const UNAUTHORIZED = 401;

export const apiOriginFor = (configured: string | undefined, hostUri: string | undefined): string => {
  if (configured) return configured.replace(/\/+$/, "");
  const host = hostUri?.split("/")[0]?.replace(/:\d+$/, "");
  return `http://${host || "localhost"}:${API_PORT}`;
};

export type TokenStore = { read: () => Promise<string | null>; write: (token: string) => Promise<void> };
type Fetch = (url: string, init: RequestInit) => Promise<Response>;

export const mintSessionToken = async (origin: string, store: TokenStore, fetchFn: Fetch = fetch): Promise<string> => {
  const res = await fetchFn(`${origin}/api/session/token`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}", credentials: "omit" });
  if (!res.ok) throw new Error(`Session token request answered ${res.status}`);
  const { token } = SessionToken.parse(await res.json());
  await store.write(token);
  return token;
};

// Sessions live in API memory, so a saved token can outlive its session. Only a signed-in token proves it is alive; a guest loses nothing by getting a fresh one.
export const ensureSessionToken = async (origin: string, store: TokenStore, fetchFn: Fetch = fetch): Promise<string> => {
  const saved = await store.read();
  if (saved) {
    const res = await fetchFn(`${origin}/api/profile`, { headers: { authorization: `Bearer ${saved}` }, credentials: "omit" }).catch(() => null);
    if (!res || res.status !== UNAUTHORIZED) return saved;
  }
  return mintSessionToken(origin, store, fetchFn);
};
