import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { Typography } from "@mui/material";
import { getContent, getSupplier } from "@wayfin/backend";
import { HotelDetail } from "@/components/hotel/HotelDetail";
import { asLocale, routing } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; id: string }> };

export const revalidate = 86400;
export const dynamicParams = true;

export const generateStaticParams = async () => {
  const content = getContent();
  const destinations = await content.getDestinations(routing.defaultLocale);
  const lists = await Promise.all(destinations.map((d) => content.getDestination(d.id, routing.defaultLocale)));
  const ids = lists.flatMap((l) => l?.hotels.map((h) => h.id) ?? []);
  return routing.locales.flatMap((locale) => ids.map((id) => ({ locale, id })));
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { locale, id } = await params;
  const hotel = await getSupplier().getHotel(id, asLocale(locale));
  if (!hotel) return {};
  return {
    title: hotel.name,
    description: hotel.about.slice(0, 155),
    openGraph: { images: hotel.images.slice(0, 1) },
    alternates: { canonical: `/${locale}/hotels/${id}`, languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}/hotels/${id}`])) },
  };
};

export default async function HotelPage({ params }: Props) {
  const { locale: raw, id } = await params;
  const locale = asLocale(raw);
  setRequestLocale(locale);
  const hotel = await getSupplier().getHotel(id, locale);
  if (!hotel) notFound();
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Hotel", name: hotel.name, description: hotel.about, image: hotel.images,
    address: { "@type": "PostalAddress", streetAddress: hotel.address }, starRating: { "@type": "Rating", ratingValue: hotel.stars },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Suspense fallback={<article><Typography variant="h1">{hotel.name}</Typography><Typography color="text.secondary">{hotel.address}</Typography><Typography>{hotel.about}</Typography></article>}>
        <HotelDetail hotel={hotel} />
      </Suspense>
    </>
  );
}
