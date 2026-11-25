import { describe, expect, it } from "vitest";
import { Booking, Locale, RateOffer, StaySearch } from "./index";

const search = (checkIn: string, checkOut: string) => ({
  destinationId: "ist", checkIn, checkOut, travellers: { adults: 2, children: 0, rooms: 1 }, locale: Locale.Ar,
});

describe("StaySearch", () => {
  it("rejects a stay that ends on the day it starts", () => {
    expect(StaySearch.safeParse(search("2027-03-10", "2027-03-10")).success).toBe(false);
  });
  it("rejects a stay that ends before it starts", () => {
    expect(StaySearch.safeParse(search("2027-03-14", "2027-03-10")).success).toBe(false);
  });
  it("accepts a four night stay", () => {
    expect(StaySearch.safeParse(search("2027-03-10", "2027-03-14")).success).toBe(true);
  });
});

describe("RateOffer", () => {
  it("accepts a guest rate without a member price", () => {
    const rate = { offerId: "o1", roomName: "Double", refundable: true, publicTotal: 88_600, currency: "USD" };
    expect(RateOffer.parse(rate).memberTotal).toBeUndefined();
  });
});

describe("Booking", () => {
  it("still accepts bookings saved before stay fields existed", () => {
    const old = {
      id: "b1", uid: "u1", hotelId: "h1", roomId: "r1", checkIn: "2027-03-10", checkOut: "2027-03-14",
      travellers: { adults: 1, children: 0, rooms: 1 }, total: 72_500, currency: "USD", status: "confirmed",
      createdAt: "2026-11-25T10:00:00.000Z", voucherCode: "WF-ABC123", pin: "1234", leadGuest: "Bassam",
    };
    expect(Booking.safeParse(old).success).toBe(true);
  });
});

describe("StaySearch limits", () => {
  it("rejects stays longer than 30 nights", () => {
    expect(StaySearch.safeParse(search("2027-03-01", "2027-04-15")).success).toBe(false);
  });
  it("rejects absurd year ranges", () => {
    expect(StaySearch.safeParse(search("0001-01-01", "9999-12-31")).success).toBe(false);
  });
  it("rejects more than 9 adults", () => {
    expect(StaySearch.safeParse({ ...search("2027-03-10", "2027-03-14"), travellers: { adults: 40, children: 0, rooms: 1 } }).success).toBe(false);
  });
});
