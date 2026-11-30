import type { Cache } from "../../common/caching/cache";
import type { HotelSupplier } from "./types";

const RATES_TTL_MS = 10 * 60_000;
const CONTENT_TTL_MS = 24 * 60 * 60_000;

export const withCache = (supplier: HotelSupplier, cache: Cache): HotelSupplier => ({
  suggestPlaces: (text, locale) => supplier.suggestPlaces(text, locale),
  getHotel: (id, locale) => cache.wrap(`hotel:${locale}:${id}`, CONTENT_TTL_MS, () => supplier.getHotel(id, locale)),
  searchStays: (q) => cache.wrap(`stays:${JSON.stringify(q)}`, RATES_TTL_MS, () => supplier.searchStays(q)),
  getRates: (hotelId, q) => cache.wrap(`rates:${hotelId}:${JSON.stringify(q)}`, RATES_TTL_MS, () => supplier.getRates(hotelId, q)),
  prebook: (offerId) => supplier.prebook(offerId),
});
