import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@wayfin/core";
import type { HotelOffer } from "@wayfin/types";
import { Stars } from "./Stars";

export const RefundChip = ({ refundable }: { refundable: boolean }) => (
  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${refundable ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}>
    {refundable ? "Free cancellation" : "Non-refundable"}
  </span>
);

export const HotelCard = ({ offer, isMember, href }: { offer: HotelOffer; isMember: boolean; href: string }) => {
  const { hotel, room } = offer;
  return (
    <article aria-label={hotel.name} className="overflow-hidden rounded-[22px] bg-surface shadow-sm">
      <div className="relative">
        <div className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]" tabIndex={0} aria-label={`${hotel.name} photos`}>
          {hotel.images.map((src, i) => (
            <Image key={src} src={src} alt={i === 0 ? hotel.name : ""} width={600} height={400} className="aspect-[3/2] w-full shrink-0 snap-center object-cover" priority={false} />
          ))}
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Members save {offer.savingPercent}%</span>
      </div>
      <Link href={href} className="block space-y-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold">{hotel.name}</h3>
          <Stars n={hotel.stars} />
        </div>
        <p className="text-xs text-ink-muted">{room.name}</p>
        <div className="flex items-end justify-between pt-1">
          <RefundChip refundable={room.refundable} />
          <div className="text-right">
            {isMember ? (
              <p><span className="mr-1 text-xs text-ink-muted line-through">{formatMoney(offer.publicTotal)}</span><span className="text-lg font-semibold">{formatMoney(offer.memberTotal)}</span></p>
            ) : (
              <p><span className="mr-1 text-xs text-ink-muted line-through">{formatMoney(offer.publicTotal)}</span><span className="font-semibold text-brand">🔒 Reveal price</span></p>
            )}
            <p className="text-[11px] text-ink-muted">Total incl. taxes &amp; fees · {offer.nights} nights</p>
          </div>
        </div>
      </Link>
    </article>
  );
};

export const HotelCardSkeleton = () => (
  <div aria-hidden="true" className="animate-pulse overflow-hidden rounded-[22px] bg-surface">
    <div className="aspect-[3/2] bg-line" />
    <div className="space-y-2 p-4"><div className="h-4 w-2/3 rounded bg-line" /><div className="h-3 w-1/2 rounded bg-line" /><div className="h-5 w-1/3 rounded bg-line" /></div>
  </div>
);
