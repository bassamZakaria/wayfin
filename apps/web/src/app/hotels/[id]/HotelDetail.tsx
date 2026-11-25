"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAppSelector } from "@wayfin/api";
import { bestOffer, formatMoney, nightsBetween } from "@wayfin/core";
import type { Amenity, Hotel } from "@wayfin/types";
import { Finn } from "@/components/Finn";
import { RefundChip } from "@/components/HotelCard";
import { Paywall } from "@/components/Paywall";
import { Stars } from "@/components/Stars";
import { supportWhatsApp } from "@/lib/backend";

const AMENITY: Record<Amenity, [string, string]> = {
  spa: ["♨", "Spa"], internet: ["📶", "Internet"], shower: ["🚿", "Shower"], bath: ["🛁", "Bath"], "tea-coffee": ["☕", "Tea / coffee"],
  safe: ["🔐", "Safe"], tv: ["📺", "TV"], minibar: ["🧊", "Minibar"], pool: ["🏊", "Pool"], gym: ["🏋", "Gym"], breakfast: ["🥐", "Breakfast"], parking: ["🅿", "Parking"],
};

export const HotelDetail = ({ hotel }: { hotel: Hotel }) => {
  const router = useRouter();
  const p = useSearchParams();
  const isMember = useAppSelector((s) => s.session.plan !== "free");
  const [paywall, setPaywall] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const checkIn = p.get("in") ?? "", checkOut = p.get("out") ?? "";
  const travellers = { adults: Number(p.get("a") ?? 1), children: Number(p.get("c") ?? 0), rooms: Number(p.get("r") ?? 1) };
  const nights = nightsBetween(checkIn, checkOut) || 1;
  const visa = p.get("visa") === "1";
  const offer = bestOffer(hotel, nights, travellers, { refundableOnly: visa });
  const saving = offer ? offer.publicTotal - offer.memberTotal : 0;

  const book = () => {
    if (!offer) return;
    const qs = new URLSearchParams({ ...(visa ? { visa: "1" } : {}), room: offer.room.id, in: checkIn, out: checkOut, a: String(travellers.adults), c: String(travellers.children), r: String(travellers.rooms) });
    if (isMember) router.push(`/book/${hotel.id}?${qs}`);
    else setPaywall(true);
  };

  return (
    <div className="pb-24">
      <div className="-mx-4 flex snap-x snap-mandatory overflow-x-auto md:mx-0 md:rounded-[22px] [scrollbar-width:none]" tabIndex={0} aria-label="Photos">
        {hotel.images.map((src, i) => <Image key={src} src={src} alt={i === 0 ? hotel.name : ""} width={1200} height={800} priority={i === 0} className="aspect-[4/3] w-full shrink-0 snap-center object-cover md:aspect-[21/9]" />)}
      </div>
      <button type="button" onClick={() => router.back()} aria-label="Back" className="absolute left-6 top-6 grid h-10 w-10 place-items-center rounded-full bg-surface/90 shadow">‹</button>

      <div className="mt-4 flex items-start justify-between gap-3">
        <h1 className="text-2xl font-semibold">{hotel.name}</h1>
        <Stars n={hotel.stars} />
      </div>
      <p className="mt-1 text-sm text-ink-muted">📍 {hotel.address}</p>

      {offer && (
        <section aria-label="Member price" className="mt-4 flex items-center justify-between rounded-[22px] bg-brand-soft p-4">
          <div>
            <p className="text-xs font-bold tracking-wider text-brand-dark">WAYFIN MEMBER PRICE <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[10px] text-ink">{offer.savingPercent}% OFF</span></p>
            <p className="mt-1 text-2xl font-semibold text-brand-dark">You save {formatMoney(saving)}</p>
            <div className="mt-1"><RefundChip refundable={offer.room.refundable} /></div>
          </div>
          <Finn size={64} />
        </section>
      )}

      <section className="mt-6">
        <div className="flex items-center justify-between"><h2 className="font-semibold">Amenities</h2>
          <button type="button" onClick={() => setShowAll((v) => !v)} className="text-sm text-brand">{showAll ? "Show less" : "View all"}</button></div>
        <ul className="mt-3 grid grid-cols-4 gap-3 text-center text-xs">
          {(showAll ? hotel.amenities : hotel.amenities.slice(0, 8)).map((a) => (
            <li key={a} className="rounded-xl bg-surface p-2"><span aria-hidden="true" className="block text-lg">{AMENITY[a][0]}</span>{AMENITY[a][1]}</li>
          ))}
        </ul>
      </section>

      <section className="mt-6"><h2 className="font-semibold">About</h2><p className="mt-2 text-sm leading-relaxed text-ink-muted">{hotel.about}</p></section>

      <a href={supportWhatsApp(`Hi, I have a question about ${hotel.name}`)} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm">💬 Ask a human on WhatsApp</a>

      {offer && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur md:bottom-4 md:mx-auto md:max-w-5xl md:rounded-2xl md:border">
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <div>
              <p className="text-xs text-ink-muted">Total for your stay · {nights} night{nights > 1 ? "s" : ""}</p>
              <p><span className="mr-2 text-sm text-ink-muted line-through">{formatMoney(offer.publicTotal)}</span><span className="text-xl font-semibold">{formatMoney(offer.memberTotal)}</span></p>
            </div>
            <button type="button" onClick={book} className="rounded-full bg-brand px-6 py-3 font-semibold text-white">Book now</button>
          </div>
        </div>
      )}
      <Paywall open={paywall} onClose={() => setPaywall(false)} savingCents={saving} onSubscribed={() => setPaywall(false)} />
    </div>
  );
};
