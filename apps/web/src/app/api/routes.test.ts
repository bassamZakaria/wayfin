import { beforeEach, describe, expect, it, vi } from "vitest";
import { SupplierError } from "@wayfin/backend";
import { Plan } from "@wayfin/types";

vi.mock("@wayfin/backend", async (orig) => {
  const real = await orig<typeof import("@wayfin/backend")>();
  const supplier = real.createMockSupplier({ latencyMs: 0 });
  return { ...real, getSupplier: () => supplier };
});

const { POST: stays } = await import("./stays/route");
const { POST: prebook } = await import("./prebook/route");
const { POST: rates } = await import("./rates/route");
const { POST: session, GET: readSession } = await import("./session/route");
const { GET: places } = await import("./places/route");
const backend = await import("@wayfin/backend");

const body = { destinationId: "ist", checkIn: "2027-03-08", checkOut: "2027-03-12", travellers: { adults: 2, children: 0, rooms: 1 }, locale: "en" };
const post = (b: unknown, cookie?: string) =>
  new Request("http://x/api", { method: "POST", body: JSON.stringify(b), headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) } });

describe("/api/stays", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("never sends member prices to guests", async () => {
    const res = await stays(post(body));
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).not.toContain("memberTotal");
    expect(JSON.parse(text).length).toBe(4);
  });
  it("sends member prices on every rate to members", async () => {
    const offers = await (await stays(post(body, "wf_plan=annual"))).json();
    for (const o of offers) for (const r of o.rates) expect(r.memberTotal).toBeGreaterThan(0);
  });
  it("rejects a stay that ends before it starts", async () => {
    expect((await stays(post({ ...body, checkOut: "2027-03-01" }))).status).toBe(400);
  });
  it("reports supplier errors with their code", async () => {
    vi.spyOn(backend.getSupplier(), "searchStays").mockRejectedValueOnce(new SupplierError("no availability", "2001"));
    const res = await stays(post(body));
    expect(res.status).toBe(502);
    const json = await res.json();
    expect(json).toMatchObject({ code: "2001" });
    expect(json.message).not.toContain("no availability");
  });
  it("refuses bodies that are not JSON (cross-site form posts)", async () => {
    const res = await stays(new Request("http://x/api", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "text/plain" } }));
    expect(res.status).toBe(415);
  });
});

describe("/api/rates", () => {
  const hotelId = async () => (await (await stays(post(body))).json())[0].hotel.id as string;
  it("never sends member prices to guests", async () => {
    const res = await rates(post({ hotelId: await hotelId(), search: body }));
    expect(res.status).toBe(200);
    expect(await res.text()).not.toContain("memberTotal");
  });
  it("sends member prices to members", async () => {
    const offer = await (await rates(post({ hotelId: await hotelId(), search: body }, "wf_plan=annual"))).json();
    expect(offer.best.memberTotal).toBeGreaterThan(0);
  });
});

describe("/api/prebook", () => {
  it("is for members only", async () => {
    expect((await prebook(post({ offerId: "x" }))).status).toBe(401);
  });
});

describe("/api/session", () => {
  it("sets an httpOnly plan cookie for a paid plan", async () => {
    const res = await session(post({ plan: Plan.enum.annual }));
    expect(res.headers.get("set-cookie")).toMatch(/wf_plan=annual.*HttpOnly/i);
  });
  it("reports the plan from the cookie, free without one", async () => {
    expect(await (await readSession(new Request("http://x/api/session", { headers: { cookie: `wf_plan=${Plan.enum.monthly}` } }))).json()).toEqual({ plan: Plan.enum.monthly });
    expect(await (await readSession(new Request("http://x/api/session"))).json()).toEqual({ plan: Plan.enum.free });
  });
  it("rejects an unknown plan", async () => {
    expect((await session(post({ plan: "gold" }))).status).toBe(400);
  });
});

describe("/api/places", () => {
  it("returns nothing for one character", async () => {
    expect(await (await places(new Request("http://x/api/places?q=i&locale=en"))).json()).toEqual([]);
  });
  it("finds Istanbul", async () => {
    const list = await (await places(new Request("http://x/api/places?q=ist&locale=en"))).json();
    expect(list[0].label).toBe("Istanbul");
  });
});
