import { describe, expect, it } from "vitest";
import type { HotelContent } from "@wayfin/types";
import rates from "./fixtures/rates.json";
import ratesError from "./fixtures/rates-error.json";
import { SupplierError, mapRates } from "./mapper";

const content = (id: string): HotelContent => ({
  id, destinationId: "ist", name: id, stars: 4, address: "x", about: "x", images: ["https://example.com/a.jpg"], amenities: [],
});
const hotels = new Map([["h-sura", content("h-sura")], ["h-cheap", content("h-cheap")]]);

describe("mapRates", () => {
  const [sura, cheap] = mapRates(rates, hotels, 8);

  it("maps member and public totals to cents", () => {
    const dbl = sura?.rates.find((r) => r.offerId === "off-sura-dbl");
    expect(dbl).toMatchObject({ memberTotal: 72_540, publicTotal: 88_600, refundable: false, currency: "USD", boardName: "Room Only" });
    expect(dbl?.roomName).toBe("Standard Double or Twin Room - 2 Twin Beds (Non Refundable)");
  });
  it("takes the higher of initial and suggested price as the public price", () => {
    expect(sura?.rates.find((r) => r.offerId === "off-sura-fam")?.publicTotal).toBe(129_000);
  });
  it("reads refundability and the free cancellation deadline", () => {
    expect(sura?.rates.find((r) => r.offerId === "off-sura-fam")).toMatchObject({ refundable: true, cancelUntil: "2027-03-03 23:59:00" });
  });
  it("picks the cheapest rate as best and keeps nights", () => {
    expect(sura?.best.offerId).toBe("off-sura-dbl");
    expect(sura?.nights).toBe(8);
  });
  it("drops the member price when the supplier gives no higher public price", () => {
    expect(cheap?.best.publicTotal).toBe(18_500);
    expect(cheap?.best.memberTotal).toBeUndefined();
  });
  it("throws a SupplierError when the supplier answers 200 with an error body", () => {
    expect(() => mapRates(ratesError, hotels, 8)).toThrow(SupplierError);
    try { mapRates(ratesError, hotels, 8); } catch (e) { expect((e as SupplierError).code).toBe("2001"); }
  });
  it("skips hotels it has no content for", () => {
    expect(mapRates(rates, new Map([["h-sura", content("h-sura")]]), 8)).toHaveLength(1);
  });
});
