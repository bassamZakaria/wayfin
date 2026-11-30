import { afterEach, describe, expect, it, vi } from "vitest";
import { Locale } from "@wayfin/types";
import { backendApi, makeStore } from "./index";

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
});
