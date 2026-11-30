import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiErrorCode, Locale } from "@wayfin/types";
import { backendApi, makeStore } from "./index";

const status401 = (body: unknown) => new Response(JSON.stringify(body), { status: 401, headers: { "content-type": "application/json" } });
const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });

describe("backendApi", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("posts stay searches to the configured backend with cookies", async () => {
    const fetchMock = vi.fn(async (_req: Request) => ok([]));
    vi.stubGlobal("fetch", fetchMock);
    const store = makeStore({ apiBaseUrl: "https://api.example.com" });
    const q = { destinationId: "ist", checkIn: "2027-03-10", checkOut: "2027-03-14", travellers: { adults: 1, children: 0, rooms: 1 }, locale: Locale.Ar };
    await store.dispatch(backendApi.endpoints.searchStays.initiate(q));
    const req = fetchMock.mock.calls[0]?.[0];
    if (!req) throw new Error("no request was sent");
    expect(req.url).toBe("https://api.example.com/api/stays");
    expect(req.method).toBe("POST");
    expect(req.credentials).toBe("include");
    expect(await req.json()).toEqual(q);
  });

  it("reads a signed-out profile as null and drops it again after sign-out", async () => {
    const profile = { uid: "u1", fullName: "Sara", currency: "USD", plan: "free", quiz: {}, isAdmin: false };
    let signedIn = false;
    vi.stubGlobal("fetch", vi.fn(async (req: Request) => {
      if (req.url.endsWith("/sign-in")) { signedIn = true; return ok(profile); }
      if (req.url.endsWith("/sign-out")) { signedIn = false; return new Response(null, { status: 204 }); }
      return signedIn ? ok(profile) : new Response(JSON.stringify({ message: "Sign in first" }), { status: 401 });
    }));
    const store = makeStore({ apiBaseUrl: "http://localhost" });
    const read = () => backendApi.endpoints.profile.select()(store.getState()).data;
    store.dispatch(backendApi.endpoints.profile.initiate());
    await vi.waitFor(() => expect(read()).toBeNull());
    await store.dispatch(backendApi.endpoints.signIn.initiate({ email: "sara@example.com" }));
    expect(read()).toMatchObject({ uid: "u1" });
    await store.dispatch(backendApi.endpoints.signOut.initiate());
    expect(read()).toBeUndefined();
  });

  it("surfaces the backend's error message", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ message: "no availability", code: "2001" }), { status: 502 })));
    const store = makeStore({ apiBaseUrl: "http://localhost" });
    const res = await store.dispatch(backendApi.endpoints.plans.initiate(Locale.En));
    expect(res.error).toMatchObject({ status: 502, data: { code: "2001" } });
  });

  it("renews an unknown session token once and retries the request with the new one", async () => {
    let token = "dead";
    const sent: (string | null)[] = [];
    vi.stubGlobal("fetch", vi.fn(async (req: Request) => {
      sent.push(req.headers.get("authorization"));
      return status401({ message: "Unknown session", code: ApiErrorCode.SessionUnknown });
    }));
    const renewToken = vi.fn(async () => { token = "fresh"; });
    const store = makeStore({ apiBaseUrl: "http://localhost", getToken: async () => token, renewToken });
    const res = await store.dispatch(backendApi.endpoints.plans.initiate(Locale.En));
    expect(renewToken).toHaveBeenCalledTimes(1);
    expect(sent).toEqual(["Bearer dead", "Bearer fresh"]);
    expect(res.error).toMatchObject({ status: 401 });
  });

  it("retries without renewing when another request already renewed the token", async () => {
    let token = "dead";
    const sent: (string | null)[] = [];
    vi.stubGlobal("fetch", vi.fn(async (req: Request) => {
      sent.push(req.headers.get("authorization"));
      if (sent.length === 1) token = "fresh";
      return req.headers.get("authorization") === "Bearer dead" ? status401({ message: "Unknown session", code: ApiErrorCode.SessionUnknown }) : ok([]);
    }));
    const renewToken = vi.fn(async () => undefined);
    const store = makeStore({ apiBaseUrl: "http://localhost", getToken: async () => token, renewToken });
    const res = await store.dispatch(backendApi.endpoints.plans.initiate(Locale.En));
    expect(renewToken).not.toHaveBeenCalled();
    expect(sent).toEqual(["Bearer dead", "Bearer fresh"]);
    expect(res.data).toEqual([]);
  });

  it("does not renew the token on a plain 401", async () => {
    const fetchMock = vi.fn(async () => status401({ message: "Sign in first" }));
    vi.stubGlobal("fetch", fetchMock);
    const renewToken = vi.fn(async () => undefined);
    const store = makeStore({ apiBaseUrl: "http://localhost", getToken: async () => "live", renewToken });
    await store.dispatch(backendApi.endpoints.myBookings.initiate());
    expect(renewToken).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("renews the token before it clears the cache on sign-out", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 204 })));
    let cachedAtRenewal: unknown;
    const store = makeStore({ apiBaseUrl: "http://localhost", getToken: async () => "live", renewToken: async () => { cachedAtRenewal = read(); } });
    const read = () => backendApi.endpoints.profile.select()(store.getState()).data;
    await store.dispatch(backendApi.util.upsertQueryEntries([{ endpointName: "profile", arg: undefined, value: null }]));
    await store.dispatch(backendApi.endpoints.signOut.initiate());
    await vi.waitFor(() => expect(read()).toBeUndefined());
    expect(cachedAtRenewal).toBeNull();
  });
});
