import { describe, expect, it } from "vitest";
import { Locale, type HotelContent, type RateOffer, type StayOffer } from "@wayfin/types";
import { applyStayFilters, formatMoney, localeTag, priceOf, stayPriceBounds, staySaving } from "./index";

const content = (id: string, stars = 4, name = `Hotel ${id}`): HotelContent => ({
  id, destinationId: "ist", name, stars, address: "x", about: "x", images: ["https://example.com/a.jpg"], amenities: [],
});
const rate = (over: Partial<RateOffer> = {}): RateOffer => ({
  offerId: "o", roomName: "Double", refundable: false, publicTotal: 100_000, memberTotal: 80_000, currency: "USD", ...over,
});
const stay = (id: string, rates: RateOffer[], stars = 4): StayOffer => ({
  hotel: content(id, stars), nights: 4, best: rates.reduce((a, b) => (priceOf(b) < priceOf(a) ? b : a)), rates,
});
const base = { sort: "stars-desc" as const, refund: [], stars: [] };

describe("stay prices", () => {
  it("uses the member price when present and the public price for guests", () => {
    expect(priceOf(rate())).toBe(80_000);
    expect(priceOf(rate({ memberTotal: undefined }))).toBe(100_000);
  });
  it("shows no saving to guests", () => {
    expect(staySaving(rate())).toBe(20);
    expect(staySaving(rate({ memberTotal: undefined }))).toBe(0);
  });
});

describe("applyStayFilters", () => {
  const cheapNonRefundable = rate({ offerId: "nr", memberTotal: 70_000 });
  const refundable = rate({ offerId: "rf", refundable: true, memberTotal: 90_000 });

  it("visa-ready mode swaps in the cheapest refundable rate", () => {
    const [only] = applyStayFilters([stay("a", [cheapNonRefundable, refundable])], { ...base, visaReady: true });
    expect(only?.best.offerId).toBe("rf");
  });
  it("visa-ready mode drops hotels with no refundable rate", () => {
    expect(applyStayFilters([stay("a", [cheapNonRefundable])], { ...base, visaReady: true })).toHaveLength(0);
  });
  it("sorts guest offers by public price", () => {
    const guest = (id: string, p: number) => stay(id, [rate({ publicTotal: p, memberTotal: undefined })]);
    const out = applyStayFilters([guest("x", 300), guest("y", 100)], { ...base, sort: "price-asc" });
    expect(out.map((o) => o.hotel.id)).toEqual(["y", "x"]);
  });
  it("keeps only the chosen star ratings", () => {
    const out = applyStayFilters([stay("a", [rate()], 5), stay("b", [rate()], 3)], { ...base, stars: [5] });
    expect(out.map((o) => o.hotel.id)).toEqual(["a"]);
  });
  it("gives price bounds over the best rates", () => {
    expect(stayPriceBounds([stay("a", [rate({ memberTotal: 50 })]), stay("b", [rate({ memberTotal: 90 })])])).toEqual({ min: 50, max: 90 });
    expect(stayPriceBounds([])).toBeNull();
  });
});

describe("locale money", () => {
  it("formats Arabic prices with Latin digits", () => {
    const text = formatMoney(16_100, "USD", localeTag(Locale.Ar));
    expect(text).toMatch(/161/);
    expect(text).not.toMatch(/[٠-٩]/);
  });
  it("maps English to en-US", () => {
    expect(localeTag(Locale.En)).toBe("en-US");
  });
});
