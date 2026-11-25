import { describe, expect, it } from "vitest";
import type { Hotel } from "@wayfin/types";
import { annualSavingCents, applyFilters, bestOffer, formatStayRange, nightsBetween, personaFor, savingPercent, searchOffers } from "./index";

const hotel = (over: Partial<Hotel> = {}): Hotel => ({
  id: "h1", destinationId: "ist", name: "Sura Palace", stars: 5, address: "x", about: "x",
  images: ["https://example.com/a.jpg"], amenities: ["spa"],
  rooms: [
    { id: "r1", name: "Double", refundable: false, publicNightly: 11_000, memberNightly: 9_000, maxGuests: 2 },
    { id: "r2", name: "Family", refundable: true, publicNightly: 20_000, memberNightly: 17_000, maxGuests: 4 },
  ],
  ...over,
});

describe("dates", () => {
  it("counts nights", () => expect(nightsBetween("2027-01-07", "2027-01-16")).toBe(9));
  it("never goes negative", () => expect(nightsBetween("2027-01-16", "2027-01-07")).toBe(0));
  it("formats ranges", () => {
    expect(formatStayRange("2027-01-07", "2027-01-16")).toBe("Jan 7–16");
    expect(formatStayRange("2027-01-30", "2027-02-02")).toBe("Jan 30–Feb 2");
  });
});

describe("pricing", () => {
  it("computes saving percent", () => expect(savingPercent(886, 725)).toBe(18));
  it("picks the cheapest room that fits", () => {
    const o = bestOffer(hotel(), 3, { adults: 2, children: 0, rooms: 1 });
    expect(o?.room.id).toBe("r1");
    expect(o?.memberTotal).toBe(27_000);
  });
  it("skips rooms too small for the party", () => {
    expect(bestOffer(hotel(), 3, { adults: 3, children: 1, rooms: 1 })?.room.id).toBe("r2");
  });
  it("annual plan saves vs monthly", () => expect(annualSavingCents()).toBe(3_088));
});

describe("search", () => {
  const q = { destinationId: "ist", checkIn: "2027-01-07", checkOut: "2027-01-10", travellers: { adults: 1, children: 0, rooms: 1 } };
  it("filters by destination", () => {
    expect(searchOffers([hotel(), hotel({ id: "h2", destinationId: "lon" })], q)).toHaveLength(1);
  });
  it("filters by refund status and sorts by price", () => {
    const offers = searchOffers([hotel(), hotel({ id: "h3", name: "Cheap Inn", stars: 3, rooms: [{ id: "r", name: "S", refundable: true, publicNightly: 5_000, memberNightly: 4_000, maxGuests: 2 }] })], q);
    const out = applyFilters(offers, { sort: "price-asc", refund: ["refundable"], stars: [] });
    expect(out.map((o) => o.hotel.id)).toEqual(["h3"]);
  });
});

describe("visa-ready mode", () => {
  it("switches each hotel to its cheapest free-cancellation room", () => {
    const q = { destinationId: "ist", checkIn: "2027-01-07", checkOut: "2027-01-10", travellers: { adults: 1, children: 0, rooms: 1 } };
    const offers = searchOffers([hotel(), hotel({ id: "h4", rooms: [{ id: "r", name: "S", refundable: true, publicNightly: 9_000, memberNightly: 8_000, maxGuests: 2 }] })], q);
    const out = applyFilters(offers, { sort: "price-asc", refund: [], stars: [], visaReady: true });
    expect(out.every((o) => o.room.refundable)).toBe(true);
    expect(out.map((o) => `${o.hotel.id}:${o.room.id}`)).toEqual(["h4:r", "h1:r2"]);
  });
});

describe("quiz", () => {
  it("maps frequency to a persona", () => {
    expect(personaFor({ frequency: "4-6" })?.id).toBe("regular");
    expect(personaFor({})).toBeNull();
  });
});
