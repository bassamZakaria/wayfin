import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ApiErrorCode, Plan } from "@wayfin/types";
import { createTestApp, search, type TestApp } from "./app";

let t: TestApp;
beforeAll(async () => { t = await createTestApp(); });
afterAll(() => t.app.close());

type Agent = ReturnType<TestApp["agent"]>;

const signedIn = async (email: string, plan?: string): Promise<Agent> => {
  const agent = t.agent();
  await agent.post("/api/session/sign-in").send({ email, name: "Sara Ali" }).expect(200);
  if (plan) await agent.post("/api/session").send({ plan }).expect(204);
  return agent;
};

const prebooked = async (agent: Agent, hotelId: string, q = search()) => {
  const offer = (await agent.post("/api/rates").send({ hotelId, search: q }).expect(200)).body;
  const prebook = (await agent.post("/api/prebook").send({ offerId: offer.best.offerId }).expect(200)).body;
  return { offer, prebook, body: { prebookId: prebook.prebookId, hotelId, search: q, leadGuest: "Sara Ali" } };
};

describe("/api/session", () => {
  it("sets an HttpOnly session cookie for a paid plan and reads the plan back", async () => {
    const agent = t.agent();
    const res = await agent.post("/api/session").send({ plan: "annual" }).expect(204);
    expect(res.headers["set-cookie"]?.[0]).toMatch(/^wf_sid=[\w-]{40,}; Path=\/; HttpOnly; SameSite=Lax/);
    expect((await agent.get("/api/session").expect(200)).body).toEqual({ plan: "annual" });
    const anonymous = await t.http().get("/api/session").expect(200);
    expect(anonymous.body).toEqual({ plan: "free" });
    expect(anonymous.headers["cache-control"]).toBe("no-store");
  });
  it("ignores the old plan cookie, so a client cannot claim a plan", async () => {
    expect((await t.http().get("/api/session").set("cookie", "wf_plan=annual").expect(200)).body).toEqual({ plan: "free" });
  });
  it("rejects an unknown plan", async () => {
    await t.http().post("/api/session").send({ plan: "gold" }).expect(400);
  });
  it("gives native clients a bearer token that works without cookies", async () => {
    const { token } = (await t.http().post("/api/session/token").send({}).expect(200)).body;
    const auth = { authorization: `Bearer ${token}` };
    await t.http().post("/api/session").set(auth).send({ plan: "monthly" }).expect(204);
    expect((await t.http().get("/api/session").set(auth).expect(200)).body).toEqual({ plan: "monthly" });
    await t.http().post("/api/session/sign-in").set(auth).send({ email: "native@example.com" }).expect(200);
    expect((await t.http().get("/api/profile").set(auth).expect(200)).body.email).toBe("native@example.com");
  });
  it("signs a session in by email, gives it a new id, and signs it out", async () => {
    const agent = t.agent();
    const first = (await agent.post("/api/session").send({ plan: "annual" })).headers["set-cookie"]?.[0];
    const signIn = await agent.post("/api/session/sign-in").send({ email: "Rotate@Example.com" }).expect(200);
    expect(signIn.body).toMatchObject({ email: "rotate@example.com", fullName: "rotate", plan: "annual" });
    expect(signIn.headers["set-cookie"]?.[0]).not.toEqual(first);
    expect((await agent.get("/api/session")).body).toEqual({ plan: "annual" });
    await agent.post("/api/session/sign-out").send({}).expect(204);
    await agent.get("/api/profile").expect(401);
    expect((await agent.get("/api/session")).body).toEqual({ plan: "free" });
  });
  it("keeps a paid plan with the member across sign-out, on the web and on a new device", async () => {
    const web = await signedIn("keeps-plan@example.com", "annual");
    await web.post("/api/session/sign-out").send({}).expect(204);
    expect((await web.get("/api/session")).body).toEqual({ plan: "free" });
    expect((await web.post("/api/session/sign-in").send({ email: "keeps-plan@example.com" }).expect(200)).body.plan).toBe("annual");
    expect((await web.get("/api/session")).body).toEqual({ plan: "annual" });
    const { token } = (await t.http().post("/api/session/token").send({}).expect(200)).body;
    const auth = { authorization: `Bearer ${token}` };
    await t.http().post("/api/session/sign-in").set(auth).send({ email: "keeps-plan@example.com" }).expect(200);
    expect((await t.http().get("/api/session").set(auth).expect(200)).body).toEqual({ plan: "annual" });
  });
  it("answers 401 to an unknown bearer token instead of opening a cookie session", async () => {
    const auth = { authorization: "Bearer gone-after-a-restart" };
    expect((await t.http().get("/api/session").set(auth).expect(401)).body).toEqual({ message: "Unknown session", code: ApiErrorCode.SessionUnknown });
    expect((await t.http().get("/api/content/plans").set(auth).expect(401)).body.code).toBe(ApiErrorCode.SessionUnknown);
    const res = await t.http().post("/api/session").set(auth).send({ plan: "annual" }).expect(401);
    expect(res.headers["set-cookie"]).toBeUndefined();
    await t.http().post("/api/session/sign-in").set(auth).send({ email: "ghost@example.com" }).expect(401);
  });
  it("never hands one member's plan to another who signs in on the same session", async () => {
    const shared = await signedIn("plan-a@example.com", Plan.enum.annual);
    expect((await shared.post("/api/session/sign-in").send({ email: "plan-b@example.com" }).expect(200)).body.plan).toBe(Plan.enum.free);
    expect((await shared.get("/api/session")).body).toEqual({ plan: Plan.enum.free });
  });
  it("keeps a member's paid plan over a guest plan they sign in from", async () => {
    await signedIn("plan-keep@example.com", Plan.enum.annual);
    const guest = t.agent();
    await guest.post("/api/session").send({ plan: Plan.enum.monthly }).expect(204);
    expect((await guest.post("/api/session/sign-in").send({ email: "plan-keep@example.com" }).expect(200)).body.plan).toBe(Plan.enum.annual);
    expect((await guest.get("/api/session")).body).toEqual({ plan: Plan.enum.annual });
  });
  it("downgrades every signed-in session of a member who cancels", async () => {
    const web = await signedIn("plan-cancel@example.com", Plan.enum.annual);
    const { token } = (await t.http().post("/api/session/token").send({}).expect(200)).body;
    const auth = { authorization: `Bearer ${token}` };
    await t.http().post("/api/session/sign-in").set(auth).send({ email: "plan-cancel@example.com" }).expect(200);
    expect((await t.http().get("/api/session").set(auth)).body).toEqual({ plan: Plan.enum.annual });
    await web.post("/api/session").send({ plan: Plan.enum.free }).expect(204);
    expect((await t.http().get("/api/session").set(auth)).body).toEqual({ plan: Plan.enum.free });
    await t.http().post("/api/prebook").set(auth).send({ offerId: "x" }).expect(403);
  });
  it("tells a live guest token apart from an unknown one", async () => {
    const { token } = (await t.http().post("/api/session/token").send({}).expect(200)).body;
    expect((await t.http().get("/api/session").set({ authorization: `Bearer ${token}` }).expect(200)).body).toEqual({ plan: "free" });
  });
});

describe("/api/profile", () => {
  it("is for signed-in users only", async () => {
    expect((await t.http().get("/api/profile").expect(401)).body).toEqual({ message: "Sign in first" });
  });
  it("updates allowed fields and refuses plan, admin or uid changes", async () => {
    const agent = await signedIn("profile@example.com");
    expect((await agent.put("/api/profile").send({ nationality: "EG" }).expect(200)).body).toMatchObject({ nationality: "EG", fullName: "Sara Ali" });
    for (const bad of [{ plan: "annual" }, { isAdmin: true }, { uid: "x" }]) await agent.put("/api/profile").send(bad).expect(400);
  });
});

describe("/api/bookings", () => {
  it("books a prebooked offer at the server's price, not the client's", async () => {
    const agent = await signedIn("book@example.com", "annual");
    const { prebook, body } = await prebooked(agent, "galata-courtyard-suites");
    await agent.post("/api/bookings").send({ ...body, total: 1 }).expect(400);
    const booking = (await agent.post("/api/bookings").send(body).expect(201)).body;
    expect(booking).toMatchObject({ total: prebook.total, hotelName: "Galata Courtyard Suites", status: "confirmed", leadGuest: "Sara Ali" });
    expect(booking.voucherCode).toMatch(/^WF-[0-9A-Z]{6}$/);
    expect((await agent.get("/api/bookings").expect(200)).body.map((b: { id: string }) => b.id)).toEqual([booking.id]);
    expect((await agent.get(`/api/bookings/${booking.id}`).expect(200)).body.id).toBe(booking.id);
  });
  it("uses each prebook once", async () => {
    const agent = await signedIn("once@example.com", "annual");
    const { body } = await prebooked(agent, "galata-courtyard-suites");
    await agent.post("/api/bookings").send(body).expect(201);
    expect((await agent.post("/api/bookings").send(body).expect(404)).body).toEqual({ message: "This offer is no longer available" });
  });
  it("books at the moved price when the hotel changed it on prebook", async () => {
    const agent = await signedIn("moved@example.com", "annual");
    const q = search({ destinationId: "lon", checkIn: "2027-03-08", checkOut: "2027-03-10" });
    const { offer, prebook, body } = await prebooked(agent, "camden-lock-rooms", q);
    expect(prebook.priceChanged).toBe(true);
    expect((await agent.post("/api/bookings").send(body).expect(201)).body.total).toBe(prebook.total);
    expect(prebook.total).toBeGreaterThan(offer.best.memberTotal);
  });
  it("hides another user's bookings and prebooks", async () => {
    const owner = await signedIn("owner@example.com", "annual");
    const { body } = await prebooked(owner, "galata-courtyard-suites");
    const other = await signedIn("other@example.com", "annual");
    await other.post("/api/bookings").send(body).expect(404);
    const booking = (await owner.post("/api/bookings").send(body).expect(201)).body;
    await other.get(`/api/bookings/${booking.id}`).expect(404);
    expect((await other.get("/api/bookings").expect(200)).body).toEqual([]);
  });
  it("prices a package at the member price for members and the public price otherwise", async () => {
    const q = search({ checkIn: "2026-12-10", checkOut: "2026-12-15" });
    const body = { packageId: "istanbul-5-nights-transfer", hotelId: "galata-courtyard-suites", search: q, leadGuest: "Sara Ali" };
    const member = await signedIn("pkg-member@example.com", "annual");
    expect((await member.post("/api/bookings").send(body).expect(201)).body).toMatchObject({ total: 64_000, roomName: "Istanbul, 5 nights with airport transfer" });
    const guest = await signedIn("pkg-guest@example.com");
    expect((await guest.post("/api/bookings").send(body).expect(201)).body.total).toBe(79_500);
    await member.post("/api/bookings").send({ ...body, search: search({ checkIn: "2026-12-10", checkOut: "2026-12-12" }) }).expect(404);
  });
  it("refuses a package for a party it is not sold for", async () => {
    const member = await signedIn("pkg-party@example.com", "annual");
    const body = (travellers: Record<string, number>) => ({
      packageId: "istanbul-5-nights-transfer", hotelId: "galata-courtyard-suites", leadGuest: "Sara Ali",
      search: search({ checkIn: "2026-12-10", checkOut: "2026-12-15", travellers }),
    });
    for (const travellers of [{ adults: 2, children: 0, rooms: 3 }, { adults: 6, children: 0, rooms: 1 }, { adults: 2, children: 2, rooms: 1 }]) {
      expect((await member.post("/api/bookings").send(body(travellers)).expect(404)).body).toEqual({ message: "This offer is no longer available" });
    }
  });
  it("is for signed-in users only", async () => {
    await t.http().get("/api/bookings").expect(401);
  });
});
