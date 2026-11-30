import type { ContentPage, DestinationView, HotelContent, Locale, PageSlug, Promo, TravelPackage } from "@wayfin/types";

export const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:4100";
const NOT_FOUND = 404;
const TIMEOUT_MS = 10_000;

const fetchJson = async <T>(path: string, locale: Locale): Promise<T | null> => {
  const res = await fetch(`${API_ORIGIN}/api${path}?locale=${locale}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (res.status === NOT_FOUND) return null;
  if (!res.ok) throw new Error(`API GET ${path} answered ${res.status}`);
  return (await res.json()) as T;
};

const fetchList = async <T>(path: string, locale: Locale): Promise<T[]> => {
  const list = await fetchJson<T[]>(path, locale);
  if (!list) throw new Error(`API GET ${path} answered ${NOT_FOUND}`);
  return list;
};

const id = (value: string) => encodeURIComponent(value);

export const serverApi = {
  getDestinations: (locale: Locale) => fetchList<DestinationView>("/content/destinations", locale),
  getDestination: (destinationId: string, locale: Locale) =>
    fetchJson<{ destination: DestinationView; hotels: HotelContent[] }>(`/content/destinations/${id(destinationId)}`, locale),
  getPackages: (locale: Locale) => fetchList<TravelPackage>("/content/packages", locale),
  getPackage: (packageId: string, locale: Locale) => fetchJson<TravelPackage>(`/content/packages/${id(packageId)}`, locale),
  getPage: (slug: PageSlug, locale: Locale) => fetchJson<ContentPage>(`/content/pages/${slug}`, locale),
  getActivePromo: (locale: Locale) => fetchJson<Promo>("/content/promo", locale),
  getHotel: (hotelId: string, locale: Locale) => fetchJson<HotelContent>(`/hotels/${id(hotelId)}`, locale),
};
