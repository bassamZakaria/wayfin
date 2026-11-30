import { CurrencyCode, Locale, type Filters, type Hotel, type RateOffer, type StayOffer, type StaySearch, type TravelPackage, type Travellers } from "@wayfin/types";
import { nightsBetween } from "./dates";
import { savingPercent } from "./pricing";
import { latinDigits } from "./money";

export const priceOf = (rate: RateOffer): number => rate.memberTotal ?? rate.publicTotal;

export const staySaving = (rate: RateOffer): number =>
  rate.memberTotal === undefined ? 0 : savingPercent(rate.publicTotal, rate.memberTotal);

const cheapest = (rates: RateOffer[]): RateOffer | undefined =>
  rates.reduce<RateOffer | undefined>((min, r) => (!min || priceOf(r) < priceOf(min) ? r : min), undefined);

const comparators: Record<Filters["sort"], (a: StayOffer, b: StayOffer) => number> = {
  "stars-desc": (a, b) => b.hotel.stars - a.hotel.stars || priceOf(a.best) - priceOf(b.best),
  "price-asc": (a, b) => priceOf(a.best) - priceOf(b.best),
  "price-desc": (a, b) => priceOf(b.best) - priceOf(a.best),
  "saving-desc": (a, b) => staySaving(b.best) - staySaving(a.best),
};

// shortcut: duplicates applyFilters for StayOffer, delete applyFilters when mobile moves to StayOffer (phase 3)
export const applyStayFilters = (offers: StayOffer[], f: Filters): StayOffer[] => {
  const text = f.text?.trim().toLowerCase();
  const pool = f.visaReady
    ? offers.flatMap((o) => {
        const best = cheapest(o.rates.filter((r) => r.refundable));
        return best ? [{ ...o, best }] : [];
      })
    : offers;
  return pool
    .filter((o) => !text || o.hotel.name.toLowerCase().includes(text))
    .filter((o) => f.refund.length === 0 || f.refund.includes(o.best.refundable ? "refundable" : "non-refundable"))
    .filter((o) => f.stars.length === 0 || f.stars.includes(o.hotel.stars))
    .filter((o) => f.priceMin === undefined || priceOf(o.best) >= f.priceMin)
    .filter((o) => f.priceMax === undefined || priceOf(o.best) <= f.priceMax)
    .sort(comparators[f.sort]);
};

export const stayPriceBounds = (offers: StayOffer[]): { min: number; max: number } | null => {
  if (offers.length === 0) return null;
  const prices = offers.map((o) => priceOf(o.best));
  return { min: Math.min(...prices), max: Math.max(...prices) };
};

const LOCALE_TAGS: Record<Locale, string> = { [Locale.Ar]: "ar-EG-u-nu-latn", [Locale.En]: "en-US" };
export const localeTag = (l: Locale): string => LOCALE_TAGS[l];

export const stayFromHotel = (h: Hotel, q: StaySearch): StayOffer | null => {
  const nights = nightsBetween(q.checkIn, q.checkOut);
  const party = q.travellers.adults + q.travellers.children;
  const rates = h.rooms
    .filter((r) => r.maxGuests * q.travellers.rooms >= party)
    .map((r): RateOffer => ({
      offerId: r.id, roomName: r.name, refundable: r.refundable, currency: CurrencyCode.enum.USD,
      publicTotal: r.publicNightly * nights * q.travellers.rooms,
      memberTotal: r.memberNightly * nights * q.travellers.rooms,
    }));
  const best = cheapest(rates);
  if (!best || nights <= 0) return null;
  const { rooms: _rooms, ...hotel } = h;
  return { hotel, nights, best, rates };
};

export const forGuests = (o: StayOffer): StayOffer => {
  const rates = o.rates.map(({ memberTotal: _m, ...r }) => r);
  const { memberTotal: _m, ...fallback } = o.best;
  return { ...o, best: cheapest(rates) ?? fallback, rates };
};

export const formatIsoDate = (iso: string, locale: Locale, opts: Intl.DateTimeFormatOptions): string =>
  latinDigits(new Intl.DateTimeFormat(localeTag(locale), { timeZone: "UTC", ...opts }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`)));

export const PACKAGE_TRAVELLERS: Travellers = { adults: 2, children: 0, rooms: 1 };

const samePartyAs = (a: Travellers, b: Travellers): boolean => a.adults === b.adults && a.children === b.children && a.rooms === b.rooms;

// shortcut: every package is sold for PACKAGE_TRAVELLERS, add a party field to TravelPackage when a deal is sold for another party
export const fitsPackage = (p: TravelPackage, hotelId: string, s: Pick<StaySearch, "checkIn" | "checkOut" | "travellers">): boolean =>
  p.hotelId === hotelId && nightsBetween(s.checkIn, s.checkOut) === p.nights && s.checkIn >= p.validFrom && s.checkIn <= p.validTo
  && samePartyAs(s.travellers, PACKAGE_TRAVELLERS);
