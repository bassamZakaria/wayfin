import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { SupplierError } from "../src/integrations/supplier/mapper";
import { createTestApp, search, type TestApp } from "./app";

let t: TestApp;
beforeAll(async () => { t = await createTestApp(); });
afterAll(() => t.app.close());

const memberAgent = async () => {
  const agent = t.agent();
  await agent.post("/api/session").send({ plan: "annual" }).expect(204);
  return agent;
};

describe("POST /api/stays", () => {
  it("never sends member prices to guests", async () => {
    const res = await t.http().post("/api/stays").send(search()).expect(200);
    expect(res.text).not.toContain("memberTotal");
    expect(res.body).toHaveLength(4);
  });
  it("sends member prices on every rate to members", async () => {
    const res = await (await memberAgent()).post("/api/stays").send(search()).expect(200);
    for (const o of res.body) for (const r of o.rates) expect(r.memberTotal).toBeGreaterThan(0);
  });
  it("hides member prices from a guest even after a member warmed the cache for the same search", async () => {
    const q = search({ checkIn: "2027-04-01", checkOut: "2027-04-03" });
    await (await memberAgent()).post("/api/stays").send(q).expect(200);
    expect((await t.http().post("/api/stays").send(q).expect(200)).text).not.toContain("memberTotal");
    const rates = { hotelId: "galata-courtyard-suites", search: q };
    await (await memberAgent()).post("/api/rates").send(rates).expect(200);
    expect((await t.http().post("/api/rates").send(rates).expect(200)).text).not.toContain("memberTotal");
  });
  it("rejects a stay that ends before it starts with the schema's message", async () => {
    const res = await t.http().post("/api/stays").send(search({ checkOut: "2027-03-01" })).expect(400);
    expect(res.body).toEqual({ message: "Stays must be 1 to 30 nights" });
  });
  it("reads malformed JSON as a missing body", async () => {
    const res = await t.http().post("/api/stays").set("content-type", "application/json").send("{bad").expect(400);
    expect(res.body).toEqual({ message: "Invalid input: expected object, received null" });
  });
  it("refuses bodies that are not JSON (cross-site form posts)", async () => {
    const res = await t.http().post("/api/stays").set("content-type", "text/plain").send(JSON.stringify(search())).expect(415);
    expect(res.body).toEqual({ message: "Send JSON" });
  });
  it("reports supplier errors with their code and hides the supplier's text", async () => {
    vi.spyOn(t.supplier, "searchStays").mockRejectedValueOnce(new SupplierError("no availability", "2001"));
    const res = await t.http().post("/api/stays").send(search({ checkIn: "2027-05-01", checkOut: "2027-05-03" })).expect(502);
    expect(res.body).toMatchObject({ code: "2001" });
    expect(res.body.message).not.toContain("no availability");
  });
});

describe("POST /api/rates", () => {
  const body = { hotelId: "galata-courtyard-suites", search: search() };
  it("never sends member prices to guests", async () => {
    expect((await t.http().post("/api/rates").send(body).expect(200)).text).not.toContain("memberTotal");
  });
  it("sends member prices to members", async () => {
    expect((await (await memberAgent()).post("/api/rates").send(body).expect(200)).body.best.memberTotal).toBeGreaterThan(0);
  });
  it("answers 404 for a hotel with no rooms", async () => {
    expect((await t.http().post("/api/rates").send({ ...body, hotelId: "nope" }).expect(404)).body).toEqual({ message: "No rooms for these dates" });
  });
});

describe("POST /api/prebook", () => {
  it("is for members only: 401 without a session, 403 for a free one", async () => {
    expect((await t.http().post("/api/prebook").send({ offerId: "x" }).expect(401)).body).toEqual({ message: "Members only" });
    const { token } = (await t.http().post("/api/session/token").send({}).expect(200)).body;
    expect((await t.http().post("/api/prebook").set({ authorization: `Bearer ${token}` }).send({ offerId: "x" }).expect(403)).body).toEqual({ message: "Members only" });
  });
  it("checks JSON before membership and membership before the body", async () => {
    await t.http().post("/api/prebook").set("content-type", "text/plain").send("x").expect(415);
    await t.http().post("/api/prebook").send({ offerId: "" }).expect(401);
  });
});

describe("GET /api/places and content", () => {
  it("returns nothing for one character and finds Istanbul", async () => {
    expect((await t.http().get("/api/places?q=i&locale=en").expect(200)).body).toEqual([]);
    expect((await t.http().get("/api/places?q=ist&locale=en").expect(200)).body[0].label).toBe("Istanbul");
  });
  it("falls back to Arabic for an unknown locale", async () => {
    expect((await t.http().get("/api/content/destinations?locale=xx").expect(200)).body[0].city).toBe("إسطنبول");
  });
  it("sends the promo as JSON null when none runs", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-06-01T00:00:00Z") });
    try {
      const res = await t.http().get("/api/content/promo?locale=en").expect(200);
      expect(res.headers["content-type"]).toMatch(/application\/json/);
      expect(res.text).toBe("null");
    } finally {
      vi.useRealTimers();
    }
  });
  it("answers 404 with a message for unknown content", async () => {
    expect((await t.http().get("/api/content/pages/nope").expect(404)).body).toEqual({ message: "Not found" });
    expect((await t.http().get("/api/hotels/nope").expect(404)).body).toEqual({ message: "Hotel not found" });
  });
});
