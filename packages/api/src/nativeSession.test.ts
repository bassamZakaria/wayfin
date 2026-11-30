import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Locale } from "@wayfin/types";
import { backendApi, type BackendExtra } from "./backendApi";
import { apiOriginFor, ensureSessionToken } from "./nativeSession";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const memory = (initial: string | null = null) => {
  let value = initial;
  return { read: async () => value, write: async (t: string) => { value = t; }, get value() { return value; } };
};

describe("apiOriginFor", () => {
  it("prefers the configured origin and drops a trailing slash", () => {
    expect(apiOriginFor("https://api.wayfin.app/", "192.168.1.5:8081")).toBe("https://api.wayfin.app");
  });
  it("uses the Metro host with the API port", () => {
    expect(apiOriginFor(undefined, "192.168.1.5:8081")).toBe("http://192.168.1.5:4100");
    expect(apiOriginFor("", "devbox.local")).toBe("http://devbox.local:4100");
    expect(apiOriginFor(undefined, "u.expo.dev/abc")).toBe("http://u.expo.dev:4100");
  });
  it("falls back to localhost without a host", () => {
    expect(apiOriginFor(undefined, undefined)).toBe("http://localhost:4100");
  });
});

describe("ensureSessionToken", () => {
  it("mints and stores a token on first launch with a JSON body", async () => {
    const store = memory();
    const fetchFn = vi.fn(async (_url: string, _init: RequestInit) => json({ token: "t1" }));
    expect(await ensureSessionToken("http://api", store, fetchFn)).toBe("t1");
    expect(store.value).toBe("t1");
    const [url, init] = fetchFn.mock.calls[0] ?? [];
    expect(url).toBe("http://api/api/session/token");
    expect(init).toMatchObject({ method: "POST", body: "{}", headers: { "content-type": "application/json" } });
  });
  it("keeps a live token, guest or signed in, after checking the session", async () => {
    const store = memory("old");
    const fetchFn = vi.fn(async (_url: string, _init: RequestInit) => json({ plan: "free" }));
    expect(await ensureSessionToken("http://api", store, fetchFn)).toBe("old");
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn.mock.calls[0]?.[0]).toBe("http://api/api/session");
  });
  it("replaces a token whose session the API no longer has", async () => {
    const store = memory("old");
    const fetchFn = vi.fn(async (url: string) => (url.endsWith("/session") ? json({ message: "Unknown session" }, 401) : json({ token: "new" })));
    expect(await ensureSessionToken("http://api", store, fetchFn)).toBe("new");
    expect(store.value).toBe("new");
  });
  it("keeps the saved token when the API is unreachable", async () => {
    const store = memory("old");
    expect(await ensureSessionToken("http://api", store, async () => { throw new TypeError("Network request failed"); })).toBe("old");
  });
  it("rejects when the API refuses to mint", async () => {
    await expect(ensureSessionToken("http://api", memory(), async () => json({ message: "down" }, 503))).rejects.toThrow("503");
  });
});

describe("backendApi with a token getter", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends the bearer token and no cookies", async () => {
    const fetchMock = vi.fn(async (_req: Request) => json([]));
    vi.stubGlobal("fetch", fetchMock);
    const extra: BackendExtra = { apiBaseUrl: "http://api", getToken: async () => "tok" };
    const store = configureStore({
      reducer: { [backendApi.reducerPath]: backendApi.reducer },
      middleware: (gdm) => gdm({ thunk: { extraArgument: extra } }).concat(backendApi.middleware),
    });
    await store.dispatch(backendApi.endpoints.plans.initiate(Locale.En));
    const req = fetchMock.mock.calls[0]?.[0];
    expect(req?.headers.get("authorization")).toBe("Bearer tok");
    expect(req?.credentials).toBe("omit");
  });
});
