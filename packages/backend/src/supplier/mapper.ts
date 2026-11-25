import type { CurrencyCode, HotelContent, RateOffer, StayOffer } from "@wayfin/types";
import { CurrencyCode as Currency } from "@wayfin/types";
import { priceOf } from "@wayfin/core";
import { LiteRatesResponse, REFUNDABLE_TAG } from "./liteapi";

export class SupplierError extends Error {
  constructor(message: string, readonly code: string) {
    super(message);
    this.name = "SupplierError";
  }
}

const cents = (amount: number | undefined): number => Math.round((amount ?? 0) * 100);

export const mapRates = (json: unknown, hotels: Map<string, HotelContent>, nights: number): StayOffer[] => {
  const parsed = LiteRatesResponse.safeParse(json);
  if (!parsed.success) throw new SupplierError("Supplier sent a response we could not read", "bad-response");
  if ("error" in parsed.data) {
    throw new SupplierError(parsed.data.error.description ?? "Supplier error", String(parsed.data.error.code));
  }
  return parsed.data.data.flatMap((h) => {
    const hotel = hotels.get(h.hotelId);
    if (!hotel) return [];
    const rates = h.roomTypes.map(({ offerId, rates: [rate] }): RateOffer => {
      const r = rate!;
      const memberTotal = cents(r.retailRate.total[0]?.amount);
      const reference = Math.max(cents(r.retailRate.initialPrice?.[0]?.amount), cents(r.retailRate.suggestedSellingPrice?.[0]?.amount));
      const currency = Currency.safeParse(r.retailRate.total[0]?.currency);
      return {
        offerId,
        roomName: r.name,
        boardName: r.boardName,
        refundable: r.cancellationPolicies.refundableTag === REFUNDABLE_TAG,
        cancelUntil: r.cancellationPolicies.cancelPolicyInfos[0]?.cancelTime,
        publicTotal: Math.max(reference, memberTotal),
        memberTotal,
        currency: currency.success ? currency.data : ("USD" satisfies CurrencyCode),
      };
    });
    const best = rates.reduce((min, r) => (priceOf(r) < priceOf(min) ? r : min));
    return [{ hotel, nights, best, rates }];
  });
};
