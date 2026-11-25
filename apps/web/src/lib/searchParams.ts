import type { SearchQuery } from "@wayfin/types";

export const toSearchUrl = (q: SearchQuery, label?: string): string => {
  const p = new URLSearchParams({
    dest: q.destinationId, in: q.checkIn, out: q.checkOut,
    a: String(q.travellers.adults), c: String(q.travellers.children), r: String(q.travellers.rooms),
  });
  if (label) p.set("label", label);
  return `/search?${p.toString()}`;
};

export const fromSearchParams = (p: URLSearchParams): (SearchQuery & { label?: string }) | null => {
  const dest = p.get("dest"), checkIn = p.get("in"), checkOut = p.get("out");
  if (!dest || !checkIn || !checkOut) return null;
  return {
    destinationId: dest, checkIn, checkOut, label: p.get("label") ?? undefined,
    travellers: { adults: Number(p.get("a") ?? 1), children: Number(p.get("c") ?? 0), rooms: Number(p.get("r") ?? 1) },
  };
};
