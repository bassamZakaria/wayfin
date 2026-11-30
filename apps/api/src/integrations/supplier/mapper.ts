import { CurrencyCode, SupplierErrorCode, type HotelContent, type RateOffer, type StayOffer } from "@wayfin/types";
import { priceOf } from "@wayfin/core";
import { LiteRatesResponse, RefundableTag } from "./liteapi";

export class SupplierError extends Error {
  constructor(message: string, readonly code: SupplierErrorCode | string) {
    super(message);
    this.name = "SupplierError";
  }
}

const cents = (amount: number | undefined): number => Math.round((amount ?? 0) * 100);

export const mapRates = (json: unknown, hotels: Map<string, HotelContent>, nights: number): StayOffer[] => {
  const parsed = LiteRatesResponse.safeParse(json);
  if (!parsed.success) throw new SupplierError("Supplier sent a response we could not read", SupplierErrorCode.BadResponse);
  if ("error" in parsed.data) {
    throw new SupplierError(parsed.data.error.description ?? "Supplier error", String(parsed.data.error.code));
  }
  return parsed.data.data.flatMap((h) => {
    const hotel = hotels.get(h.hotelId);
    if (!hotel) return [];
    const rates = h.roomTypes.flatMap(({ offerId, rates: [r] }): RateOffer[] => {
      if (!r) return [];
      const memberTotal = cents(r.retailRate.total[0]?.amount);
      const reference = Math.max(cents(r.retailRate.initialPrice?.[0]?.amount), cents(r.retailRate.suggestedSellingPrice?.[0]?.amount));
      const currency = CurrencyCode.safeParse(r.retailRate.total[0]?.currency);
      return [{
        offerId,
        roomName: r.name,
        boardName: r.boardName,
        refundable: r.cancellationPolicies.refundableTag === RefundableTag.Refundable,
        cancelUntil: r.cancellationPolicies.cancelPolicyInfos[0]?.cancelTime,
        publicTotal: Math.max(reference, memberTotal),
        memberTotal: reference > memberTotal ? memberTotal : undefined,
        currency: currency.success ? currency.data : CurrencyCode.enum.USD,
      }];
    });
    const best = rates.reduce<RateOffer | undefined>((min, r) => (!min || priceOf(r) < priceOf(min) ? r : min), undefined);
    return best ? [{ hotel, nights, best, rates }] : [];
  });
};
