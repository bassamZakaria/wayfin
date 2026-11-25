import { Locale, type Filters, type RateOffer, type StayOffer } from "@wayfin/types";
import { savingPercent } from "./pricing";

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
