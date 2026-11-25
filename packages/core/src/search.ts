import type { Filters, Hotel, HotelOffer, SearchQuery } from "@wayfin/types";
import { nightsBetween } from "./dates";
import { bestOffer } from "./pricing";

export const searchOffers = (hotels: Hotel[], q: SearchQuery): HotelOffer[] => {
  const nights = nightsBetween(q.checkIn, q.checkOut);
  return hotels
    .filter((h) => h.destinationId === q.destinationId)
    .map((h) => bestOffer(h, nights, q.travellers))
    .filter((o): o is HotelOffer => o !== null);
};

const comparators: Record<Filters["sort"], (a: HotelOffer, b: HotelOffer) => number> = {
  "stars-desc": (a, b) => b.hotel.stars - a.hotel.stars || a.memberTotal - b.memberTotal,
  "price-asc": (a, b) => a.memberTotal - b.memberTotal,
  "price-desc": (a, b) => b.memberTotal - a.memberTotal,
  "saving-desc": (a, b) => b.savingPercent - a.savingPercent,
};

export const applyFilters = (offers: HotelOffer[], f: Filters): HotelOffer[] => {
  const text = f.text?.trim().toLowerCase();
  const pool = f.visaReady ? offers.flatMap((o) => (o.refundableOffer ? [o.refundableOffer] : [])) : offers;
  return pool
    .filter((o) => !text || o.hotel.name.toLowerCase().includes(text))
    .filter((o) => f.refund.length === 0 || f.refund.includes(o.room.refundable ? "refundable" : "non-refundable"))
    .filter((o) => f.stars.length === 0 || f.stars.includes(o.hotel.stars))
    .filter((o) => f.priceMin === undefined || o.memberTotal >= f.priceMin)
    .filter((o) => f.priceMax === undefined || o.memberTotal <= f.priceMax)
    .sort(comparators[f.sort]);
};

export const priceBounds = (offers: HotelOffer[]): { min: number; max: number } | null =>
  offers.length === 0
    ? null
    : {
        min: Math.min(...offers.map((o) => o.memberTotal)),
        max: Math.max(...offers.map((o) => o.memberTotal)),
      };
