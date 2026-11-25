import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDataSource } from "@/lib/backend";
import { HotelDetail } from "./HotelDetail";

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  const hotels = await getDataSource().listHotels();
  return hotels.map((h) => ({ id: h.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hotel = await getDataSource().getHotel((await params).id);
  return hotel ? { title: hotel.name, description: hotel.about.slice(0, 155), openGraph: { images: hotel.images.slice(0, 1) } } : {};
}

/** Statically generated per hotel (SEO); pricing for the chosen dates is computed client-side. */
export default async function HotelPage({ params }: Props) {
  const hotel = await getDataSource().getHotel((await params).id);
  if (!hotel) notFound();
  return (
    <Suspense fallback={<article><h1 className="text-2xl font-semibold">{hotel.name}</h1><p className="text-sm text-ink-muted">{hotel.address}</p><p className="mt-4 text-sm">{hotel.about}</p></article>}>
      <HotelDetail hotel={hotel} />
    </Suspense>
  );
}
