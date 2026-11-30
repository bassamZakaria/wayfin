import { describe, expect, it } from "vitest";
import { CurrencyCode, Locale, type HotelContent, type RateOffer, type StayOffer, type TravelPackage } from "@wayfin/types";
import { applyStayFilters, bestOffer, formatMoney, localeTag, priceOf, stayFromHotel, stayPriceBounds, staySaving, monthGrid, forGuests, formatIsoDate, fitsPackage, PACKAGE_TRAVELLERS, latinDigits } from "./index";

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
    expect(text).not.toMatch(/US/);
    expect(text).not.toMatch(/[٠-٩]/);
  });
  it("works without formatToParts, as on Hermes", () => {
    const original = Intl.NumberFormat.prototype.formatToParts;
    Reflect.deleteProperty(Intl.NumberFormat.prototype, "formatToParts");
    try {
      expect(formatMoney(161_000)).toBe("$1,610");
      expect(formatMoney(161_000, "EGP")).toBe("E£ 78,085");
    } finally {
      Intl.NumberFormat.prototype.formatToParts = original;
    }
  });
  it("turns Arabic-Indic digits into Latin ones", () => {
    expect(latinDigits("٤٣٧٫٥ $ · ١٠ ديسمبر ٢٠٢٦")).toBe("437.5 $ · 10 ديسمبر 2026");
  });
  it("maps English to en-US", () => {
    expect(localeTag(Locale.En)).toBe("en-US");
  });
});

describe("stayFromHotel", () => {
  const hotel = {
    id: "h1", destinationId: "ist", name: "Sura", stars: 5, address: "x", about: "x", images: ["https://example.com/a.jpg"], amenities: [],
    rooms: [
      { id: "r1", name: "Double", refundable: false, publicNightly: 11_000, memberNightly: 9_000, maxGuests: 2 },
      { id: "r2", name: "Family", refundable: true, publicNightly: 20_000, memberNightly: 17_000, maxGuests: 4 },
    ],
  };
  const q = { destinationId: "ist", checkIn: "2027-03-10", checkOut: "2027-03-14", travellers: { adults: 2, children: 0, rooms: 1 }, locale: Locale.En };

  it("prices the same as bestOffer for the stay", () => {
    const stay = stayFromHotel(hotel, q);
    const offer = bestOffer(hotel, 4, q.travellers);
    expect(stay?.best).toMatchObject({ publicTotal: offer?.publicTotal, memberTotal: offer?.memberTotal, offerId: "r1" });
    expect(stay?.rates).toHaveLength(2);
  });
  it("returns null when no room fits the party", () => {
    expect(stayFromHotel(hotel, { ...q, travellers: { adults: 9, children: 0, rooms: 1 } })).toBeNull();
  });
});

describe("monthGrid", () => {
  it("pads December 2026 so the 1st (a Tuesday) lands under Tuesday with Saturday-first weeks", () => {
    const grid = monthGrid(2026, 11, 6);
    expect(grid.slice(0, 4)).toEqual([null, null, null, "2026-12-01"]);
    expect(grid.filter(Boolean)).toHaveLength(31);
  });
  it("starts on Sunday for Sunday-first weeks", () => {
    expect(monthGrid(2026, 11, 0).slice(0, 3)).toEqual([null, null, "2026-12-01"]);
  });
});

describe("forGuests", () => {
  it("drops member prices and re-picks the cheapest public rate as best", () => {
    const a = rate({ offerId: "a", publicTotal: 500, memberTotal: 300 });
    const b = rate({ offerId: "b", publicTotal: 400, memberTotal: 380 });
    const out = forGuests({ hotel: content("h"), nights: 2, best: a, rates: [a, b] });
    expect(out.best.offerId).toBe("b");
    expect(JSON.stringify(out)).not.toContain("memberTotal");
  });
});

  it("never leaks a member price when a hotel has no rates", () => {
    const only = rate({ memberTotal: 300 });
    expect(JSON.stringify(forGuests({ hotel: content("h"), nights: 1, best: only, rates: [] }))).not.toContain("memberTotal");
  });

describe("formatIsoDate", () => {
  it("formats a date-only string without shifting the day", () => {
    expect(formatIsoDate("2027-03-10", Locale.En, { month: "short", day: "numeric" })).toBe("Mar 10");
  });
  it("accepts supplier timestamps", () => {
    expect(formatIsoDate("2027-03-03 23:59:00", Locale.En, { month: "short", day: "numeric" })).toBe("Mar 3");
  });
});

describe("fitsPackage", () => {
  const pkg: TravelPackage = {
    id: "p1", destinationId: "ist", hotelId: "h1", title: "x", summary: "x", nights: 3, extras: [], priceTotal: 50_000, publicTotal: 60_000,
    currency: CurrencyCode.enum.USD, imageUrl: "x", validFrom: "2027-03-01", validTo: "2027-03-31",
  };
  const travellers = PACKAGE_TRAVELLERS;
  it("accepts the deal's hotel, nights and party inside its dates", () => {
    expect(fitsPackage(pkg, "h1", { checkIn: "2027-03-10", checkOut: "2027-03-13", travellers })).toBe(true);
  });
  it("rejects another hotel, other nights or dates outside the deal", () => {
    expect(fitsPackage(pkg, "h2", { checkIn: "2027-03-10", checkOut: "2027-03-13", travellers })).toBe(false);
    expect(fitsPackage(pkg, "h1", { checkIn: "2027-03-10", checkOut: "2027-03-20", travellers })).toBe(false);
    expect(fitsPackage(pkg, "h1", { checkIn: "2027-04-02", checkOut: "2027-04-05", travellers })).toBe(false);
  });
  it("rejects a party the deal is not sold for", () => {
    const stay = { checkIn: "2027-03-10", checkOut: "2027-03-13" };
    expect(fitsPackage(pkg, "h1", { ...stay, travellers: { ...travellers, rooms: 2 } })).toBe(false);
    expect(fitsPackage(pkg, "h1", { ...stay, travellers: { ...travellers, adults: 4 } })).toBe(false);
    expect(fitsPackage(pkg, "h1", { ...stay, travellers: { ...travellers, children: 1 } })).toBe(false);
  });
});
