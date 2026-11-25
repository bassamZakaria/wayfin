import type { MetadataRoute } from "next";
import { getContent } from "@wayfin/backend";
import { PageSlug } from "@wayfin/types";
import { routing } from "@/i18n/routing";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = getContent();
  const destinations = await content.getDestinations(routing.defaultLocale);
  const details = await Promise.all(destinations.map((d) => content.getDestination(d.id, routing.defaultLocale)));
  const packages = await content.getPackages(routing.defaultLocale);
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
