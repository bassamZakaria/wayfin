import type { Hotel, HotelOffer, Room, Travellers } from "@wayfin/types";

export const savingPercent = (publicPrice: number, memberPrice: number): number =>
  publicPrice <= 0 ? 0 : Math.max(0, Math.round(((publicPrice - memberPrice) / publicPrice) * 100));

const fits = (room: Room, t: Travellers): boolean => room.maxGuests * t.rooms >= t.adults + t.children;

/** Cheapest room that fits the party, priced for the whole stay. Null when nothing fits. */
export const bestOffer = (hotel: Hotel, nights: number, t: Travellers, opts: { refundableOnly?: boolean } = {}): HotelOffer | null => {
  const candidates = hotel.rooms.filter((r) => fits(r, t) && (!opts.refundableOnly || r.refundable));
  if (candidates.length === 0 || nights <= 0) return null;
  const room = candidates.reduce((min, r) => (r.memberNightly < min.memberNightly ? r : min));
  const publicTotal = room.publicNightly * nights * t.rooms;
  const memberTotal = room.memberNightly * nights * t.rooms;
  const offer: HotelOffer = { hotel, room, nights, publicTotal, memberTotal, savingPercent: savingPercent(publicTotal, memberTotal) };
  if (!opts.refundableOnly) {
    const alt = room.refundable ? offer : bestOffer(hotel, nights, t, { refundableOnly: true });
    if (alt) offer.refundableOffer = alt;
  }
  return offer;
};

export const PLANS = {
  monthly: { id: "monthly", priceCents: 999, label: "Monthly" },
  annual: { id: "annual", priceCents: 8900, label: "Annual" },
} as const;

/** What the annual plan saves vs 12 monthly payments, in cents. */
export const annualSavingCents = (): number => PLANS.monthly.priceCents * 12 - PLANS.annual.priceCents;
