import { describe, expect, it } from "vitest";
import { Locale, type StaySearch } from "@wayfin/types";
import { priceOf } from "@wayfin/core";
import { createMockSupplier } from "./mock";

const q = (checkIn: string, checkOut: string, over: Partial<StaySearch> = {}): StaySearch => ({
  destinationId: "ist", checkIn, checkOut, travellers: { adults: 2, children: 0, rooms: 1 }, locale: Locale.En, ...over,
});
const supplier = createMockSupplier({ latencyMs: 0 });
const found = <T>(value: T | undefined): T => {
  if (value === undefined) throw new Error("expected a value");
  return value;
};

describe("mock supplier", () => {
  it("returns every Istanbul hotel for a stay", async () => {
    expect(await supplier.searchStays(q("2027-03-08", "2027-03-12"))).toHaveLength(4);
  });
  it("charges more for a stay over Thursday and Friday nights", async () => {
    const weekday = await supplier.searchStays(q("2027-03-08", "2027-03-10"));
    const weekend = await supplier.searchStays(q("2027-03-11", "2027-03-13"));
    const price = (list: typeof weekday, id: string) => priceOf(found(list.find((o) => o.hotel.id === id)).best);
    const id = found(weekday[0]).hotel.id;
    expect(price(weekend, id)).toBeGreaterThan(price(weekday, id));
  });
  it("finds places in Arabic", async () => {
    const [first] = await supplier.suggestPlaces("إسط", Locale.Ar);
    expect(first?.destinationId).toBe("ist");
  });
  it("returns hotel content in the requested language", async () => {
    const en = await supplier.getHotel("galata-courtyard-suites", Locale.En);
    const ar = await supplier.getHotel("galata-courtyard-suites", Locale.Ar);
    expect(en?.about).not.toEqual(ar?.about);
    expect(await supplier.getHotel("nope", Locale.En)).toBeNull();
  });
  it("prebooks at the same price, except for the hotel whose price moves", async () => {
    const stable = found((await supplier.searchStays(q("2027-03-08", "2027-03-10")))[0]);
    const same = await supplier.prebook(stable.best.offerId);
    expect(same).toMatchObject({ priceChanged: false, total: priceOf(stable.best) });
    const london = await supplier.searchStays(q("2027-03-08", "2027-03-10", { destinationId: "lon" }));
    const camden = found(london.find((o) => o.hotel.id === "camden-lock-rooms"));
    const moved = await supplier.prebook(camden.best.offerId);
    expect(moved.priceChanged).toBe(true);
    expect(moved.total).toBeGreaterThan(priceOf(camden.best));
  });
});
