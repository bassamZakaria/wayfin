import type { SearchQuery } from "@wayfin/types";

const params = (q: SearchQuery) => new URLSearchParams({
  in: q.checkIn, out: q.checkOut, a: String(q.travellers.adults), c: String(q.travellers.children), r: String(q.travellers.rooms),
});

export const toSearchUrl = (q: SearchQuery, label?: string): string => {
  const p = new URLSearchParams({ dest: q.destinationId, ...Object.fromEntries(params(q)) });
  if (label) p.set("label", label);
  return `/search?${p.toString()}`;
};

export const toBookUrl = (hotelId: string, q: SearchQuery, extra: Record<string, string>): string =>
  `/book/${hotelId}?${new URLSearchParams({ ...extra, ...Object.fromEntries(params(q)) }).toString()}`;

export const toHotelUrl = (hotelId: string, q?: SearchQuery): string => (q ? `/hotels/${hotelId}?${params(q).toString()}` : `/hotels/${hotelId}`);

const count = (v: string | null, fallback: number) => {
  const n = Number(v ?? fallback);
  return Number.isInteger(n) ? n : fallback;
};

export const fromSearchParams = (p: URLSearchParams, destinationId?: string): (SearchQuery & { label?: string }) | null => {
  const dest = destinationId ?? p.get("dest"), checkIn = p.get("in"), checkOut = p.get("out");
  if (!dest || !checkIn || !checkOut) return null;
  return {
    destinationId: dest, checkIn, checkOut, label: p.get("label") ?? undefined,
    travellers: { adults: count(p.get("a"), 1), children: count(p.get("c"), 0), rooms: count(p.get("r"), 1) },
  };
};
