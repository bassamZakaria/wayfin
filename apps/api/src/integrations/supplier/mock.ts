import { CurrencyCode, Locale, PlaceKind, StaySearch, SupplierErrorCode, type Hotel, type HotelContent, type PrebookResult, type StayOffer } from "@wayfin/types";
import { nightsBetween } from "@wayfin/core";
import { destinationText, hotelAbout, hotels as seedHotels, places, type Place } from "@wayfin/seed";
import { mapRates, SupplierError } from "./mapper";
import { RefundableTag } from "./liteapi";
import type { HotelSupplier } from "./types";

const PRICE_MOVES_ON_PREBOOK = new Set(["camden-lock-rooms"]);
const WEEKEND_UPLIFT = 1.15;
const PREBOOK_MOVE = 1.04;
const THURSDAY = 4;
const FRIDAY = 5;

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const nightlyFactor = (checkIn: string, nights: number): number[] =>
  Array.from({ length: nights }, (_, i) => {
    const day = new Date(`${checkIn}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() + i);
    return [THURSDAY, FRIDAY].includes(day.getUTCDay()) ? WEEKEND_UPLIFT : 1;
  });

const stayCents = (nightly: number, factors: number[], rooms: number) =>
  Math.round(factors.reduce((sum, f) => sum + nightly * f, 0) * rooms);

const offerId = (roomId: string, q: Pick<StaySearch, "checkIn" | "checkOut" | "travellers">) =>
  [roomId, q.checkIn, q.checkOut, q.travellers.rooms].join("|");

const content = (h: Hotel, locale: Locale): HotelContent => {
  const { rooms: _rooms, ...rest } = h;
  const city = destinationText[h.destinationId]?.city ?? { ar: h.destinationId, en: h.destinationId };
  return { ...rest, about: hotelAbout(h.name, city)[locale] };
};

const fits = (h: Hotel, q: StaySearch) =>
  h.rooms.filter((r) => r.maxGuests * q.travellers.rooms >= q.travellers.adults + q.travellers.children);

const toLiteRates = (list: Hotel[], q: StaySearch) => {
  const factors = nightlyFactor(q.checkIn, nightsBetween(q.checkIn, q.checkOut));
  return {
    data: list.map((h) => ({
      hotelId: h.id,
      roomTypes: fits(h, q).map((r) => ({
        offerId: offerId(r.id, q),
        rates: [{
          rateId: r.id,
          name: `${r.name} (${r.refundable ? "Refundable" : "Non Refundable"})`,
          boardName: "Room Only",
          retailRate: {
            total: [{ amount: stayCents(r.memberNightly, factors, q.travellers.rooms) / 100, currency: CurrencyCode.enum.USD }],
            initialPrice: [{ amount: stayCents(r.publicNightly, factors, q.travellers.rooms) / 100, currency: CurrencyCode.enum.USD }],
          },
          cancellationPolicies: {
            refundableTag: r.refundable ? RefundableTag.Refundable : RefundableTag.NonRefundable,
            cancelPolicyInfos: r.refundable ? [{ cancelTime: `${q.checkIn} 12:00:00` }] : [],
          },
        }],
      })),
    })).filter((h) => h.roomTypes.length > 0),
  };
};

const localizedPlace = (p: Place, locale: Locale): Place => {
  const d = destinationText[p.destinationId];
  if (!d) return p;
  return p.kind === PlaceKind.City
    ? { ...p, label: d.city[locale], sublabel: d.country[locale] }
    : { ...p, sublabel: [d.city[locale], d.country[locale]].join(locale === Locale.Ar ? "، " : ", ") };
};

export type HotelCatalog = () => Promise<Hotel[]>;

export const createMockSupplier = ({ latencyMs = 600, catalog = async () => seedHotels }: { latencyMs?: number; catalog?: HotelCatalog } = {}): HotelSupplier => {
  const search = (list: Hotel[], q: StaySearch): StayOffer[] =>
    mapRates(toLiteRates(list, q), new Map(list.map((h) => [h.id, content(h, q.locale)])), nightsBetween(q.checkIn, q.checkOut));
  const byId = async (id: string) => (await catalog()).find((h) => h.id === id);

  return {
    async suggestPlaces(text, locale) {
      const t = text.trim().toLowerCase();
      if (t.length < 2) return [];
      return places
        .map((p) => localizedPlace(p, locale))
        .filter((p) => {
          const d = destinationText[p.destinationId];
          const names = [p.label, p.sublabel, d?.city.ar, d?.city.en].filter((s): s is string => Boolean(s)).map((s) => s.toLowerCase());
          return names.some((n) => n.includes(t));
        })
        .slice(0, 8);
    },
    async getHotel(id, locale) {
      const h = await byId(id);
      return h ? content(h, locale) : null;
    },
    async searchStays(q) {
      await delay(latencyMs);
      return search((await catalog()).filter((h) => h.destinationId === q.destinationId), q);
    },
    async getRates(hotelId, q) {
      await delay(latencyMs);
      const h = await byId(hotelId);
      return h ? (search([h], q)[0] ?? null) : null;
    },
    async prebook(id): Promise<PrebookResult> {
      await delay(latencyMs);
      const [roomId, checkIn = "", checkOut = "", rooms = ""] = id.split("|");
      const hotel = (await catalog()).find((h) => h.rooms.some((r) => r.id === roomId));
      const room = hotel?.rooms.find((r) => r.id === roomId);
      const valid = StaySearch.safeParse({ destinationId: hotel?.destinationId, checkIn, checkOut, travellers: { adults: 1, children: 0, rooms: Number(rooms) }, locale: Locale.En });
      if (!hotel || !room || !valid.success) throw new SupplierError("This offer is no longer available", SupplierErrorCode.OfferExpired);
      const quoted = stayCents(room.memberNightly, nightlyFactor(checkIn, nightsBetween(checkIn, checkOut)), Number(rooms));
      const moves = PRICE_MOVES_ON_PREBOOK.has(hotel.id);
      return { offerId: id, prebookId: `pb-${id}`, total: moves ? Math.round(quoted * PREBOOK_MOVE) : quoted, priceChanged: moves, cancellationChanged: false };
    },
  };
};
