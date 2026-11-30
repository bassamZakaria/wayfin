import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp, search, type TestApp } from "./app";

let t: TestApp;
beforeAll(async () => { t = await createTestApp(); });
afterAll(() => t.app.close());

const KEY = { "x-admin-key": "wayfin-dev-admin" };

describe("/api/admin", () => {
  it("refuses requests without the admin key", async () => {
    for (const path of ["/api/admin/hotels", "/api/admin/bookings", "/api/admin/members", "/api/admin/packages"]) {
      await t.http().get(path).expect(401);
      await t.http().get(path).set("x-admin-key", "wrong").expect(401);
    }
  });
  it("updates a hotel's rates and the next search sees them", async () => {
    const rates = { hotelId: "galata-courtyard-suites", search: search() };
    const before = (await t.http().post("/api/rates").send(rates).expect(200)).body.best.publicTotal;
    const hotel = (await t.http().get("/api/admin/hotels/galata-courtyard-suites").set(KEY).expect(200)).body;
    const rooms = hotel.rooms.map((r: { publicNightly: number }) => ({ ...r, publicNightly: r.publicNightly * 2 }));
    await t.http().put(`/api/admin/hotels/${hotel.id}`).set(KEY).send({ ...hotel, rooms }).expect(200);
    expect((await t.http().post("/api/rates").send(rates).expect(200)).body.best.publicTotal).toBeGreaterThan(before);
    await t.http().put("/api/admin/hotels/other").set(KEY).send(hotel).expect(400);
  });
  it("lists bookings and members and changes a booking's status", async () => {
    const agent = t.agent();
    await agent.post("/api/session/sign-in").send({ email: "admin-view@example.com" }).expect(200);
    const q = search({ checkIn: "2026-12-10", checkOut: "2026-12-15" });
    const booking = (await agent.post("/api/bookings").send({ packageId: "istanbul-5-nights-transfer", hotelId: "galata-courtyard-suites", search: q, leadGuest: "Sara" }).expect(201)).body;
    expect((await t.http().get("/api/admin/members").set(KEY).expect(200)).body.map((m: { email: string }) => m.email)).toContain("admin-view@example.com");
    expect((await t.http().patch(`/api/admin/bookings/${booking.id}`).set(KEY).send({ status: "cancelled" }).expect(200)).body.status).toBe("cancelled");
    await t.http().patch(`/api/admin/bookings/${booking.id}`).set(KEY).send({ status: "lost" }).expect(400);
    await t.http().patch("/api/admin/bookings/nope").set(KEY).send({ status: "cancelled" }).expect(404);
  });
  it("creates, edits and deletes packages that the site then serves", async () => {
    const pkg = (await t.http().get("/api/admin/packages/istanbul-5-nights-transfer").set(KEY).expect(200)).body;
    const copy = { ...pkg, id: "ist-copy", title: { en: "Copy", ar: "نسخة" } };
    await t.http().put("/api/admin/packages/ist-copy").set(KEY).send(copy).expect(200);
    expect((await t.http().get("/api/content/packages/ist-copy?locale=en").expect(200)).body.title).toBe("Copy");
    await t.http().put("/api/admin/packages/ist-copy").set(KEY).send({ ...copy, priceTotal: -1 }).expect(400);
    await t.http().delete("/api/admin/packages/ist-copy").set(KEY).expect(204);
    await t.http().get("/api/content/packages/ist-copy").expect(404);
    await t.http().delete("/api/admin/packages/ist-copy").set(KEY).expect(404);
  });
});
