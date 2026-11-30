import type { MetadataRoute } from "next";
import { serverApi } from "@/lib/serverApi";
import { PageSlug } from "@wayfin/types";
import { routing } from "@/i18n/routing";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const destinations = await serverApi.getDestinations(routing.defaultLocale);
  const details = await Promise.all(destinations.map((d) => serverApi.getDestination(d.id, routing.defaultLocale)));
  const packages = await serverApi.getPackages(routing.defaultLocale);
  const paths = [
    "", "/destinations", "/packages",
    ...destinations.map((d) => `/destinations/${d.id}`),
    ...details.flatMap((d) => d?.hotels.map((h) => `/hotels/${h.id}`) ?? []),
    ...packages.map((p) => `/packages/${p.id}`),
    ...Object.values(PageSlug).map((s) => `/info/${s}`),
  ];
  return paths.map((path) => ({
    url: `${base}/${routing.defaultLocale}${path}`,
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `${base}/${l}${path}`])) },
  }));
}
