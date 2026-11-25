import type { HotelContent, Locale, PrebookResult, StayOffer, StaySearch } from "@wayfin/types";
import type { Place } from "@wayfin/types";

export interface HotelSupplier {
  suggestPlaces(text: string, locale: Locale): Promise<Place[]>;
  getHotel(id: string, locale: Locale): Promise<HotelContent | null>;
  searchStays(q: StaySearch): Promise<StayOffer[]>;
  getRates(hotelId: string, q: StaySearch): Promise<StayOffer | null>;
  prebook(offerId: string): Promise<PrebookResult>;
}
