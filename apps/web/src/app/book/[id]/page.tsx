import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDataSource } from "@/lib/backend";
import { Checkout } from "./Checkout";

export const metadata = { title: "Review your booking", robots: { index: false } };

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const hotel = await getDataSource().getHotel((await params).id);
  if (!hotel) notFound();
  return <Suspense><Checkout hotel={hotel} /></Suspense>;
}
