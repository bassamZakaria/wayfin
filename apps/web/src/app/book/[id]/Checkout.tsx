"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAppSelector, useCreateBookingMutation } from "@wayfin/api";
import { formatMoney, formatStayRange, nightsBetween } from "@wayfin/core";
import type { Booking, Hotel } from "@wayfin/types";
import { useAuth } from "@/components/Providers";

/** Print-only page in the format Schengen consulates ask for: name as in passport, booking number + PIN, dates, hotel contact. */
const EmbassyConfirmation = ({ booking, hotel, roomName }: { booking: Booking; hotel: Hotel; roomName: string }) => (
  <article aria-label="Embassy-ready hotel confirmation" className="hidden print:block print:text-black">
    <h1 className="text-2xl font-bold">Hotel reservation confirmation</h1>
    <p className="mt-1 text-sm">Issued by Wayfin on {booking.createdAt.slice(0, 10)}</p>
    <table className="mt-6 w-full text-left text-sm"><tbody>
      {[
        ["Lead guest (as in passport)", booking.leadGuest],
        ["Booking number", booking.voucherCode],
        ["PIN", booking.pin],
        ["Hotel", hotel.name],
        ["Address", hotel.address],
        ["Room", roomName],
        ["Check-in", booking.checkIn],
        ["Check-out", booking.checkOut],
        ["Guests / rooms", `${booking.travellers.adults + booking.travellers.children} / ${booking.travellers.rooms}`],
        ["Status", booking.status.toUpperCase()],
      ].map(([k, v]) => <tr key={k} className="border-b"><th className="py-2 pr-4 font-medium">{k}</th><td>{v}</td></tr>)}
    </tbody></table>
    <p className="mt-6 text-xs">The consulate can verify this booking with the booking number and PIN. Dates should match your flight reservation.</p>
  </article>
);

export const Checkout = ({ hotel }: { hotel: Hotel }) => {
  const p = useSearchParams();
  const { user, client } = useAuth();
  const isMember = useAppSelector((s) => s.session.plan !== "free");
  const [createBooking, { isLoading }] = useCreateBookingMutation();
  const [done, setDone] = useState<Booking | null>(null);
  const [name, setName] = useState(user?.displayName ?? "");

  const room = hotel.rooms.find((r) => r.id === p.get("room")) ?? hotel.rooms[0]!;
  const checkIn = p.get("in") ?? "", checkOut = p.get("out") ?? "";
  const travellers = { adults: Number(p.get("a") ?? 1), children: Number(p.get("c") ?? 0), rooms: Number(p.get("r") ?? 1) };
  const nights = nightsBetween(checkIn, checkOut) || 1;
  const total = room.memberNightly * nights * travellers.rooms;

  if (!isMember) return <p>Member prices need a membership. <Link href="/membership" className="text-brand underline">Become a member</Link>.</p>;

  const confirm = async () => {
    const u = user ?? (await client.continueAsGuest());
    const b = await createBooking({ uid: u.uid, hotelId: hotel.id, roomId: room.id, checkIn, checkOut, travellers, total, currency: "USD", leadGuest: name.trim() }).unwrap();
    setDone(b);
  };

  if (done) return (
    <>
    <section className="mx-auto max-w-md space-y-3 rounded-[22px] bg-surface p-6 text-center shadow-sm print:hidden">
      <h1 className="text-2xl font-semibold">You're booked! 🎉</h1>
      <p className="text-sm text-ink-muted">{hotel.name} · {formatStayRange(checkIn, checkOut)}</p>
      <p className="rounded-xl bg-brand-soft py-4 font-mono text-2xl tracking-widest text-brand-dark" aria-label="Voucher code">{done.voucherCode}</p>
      <p className="text-xs text-ink-muted">Show this voucher at check-in. It is also in My Trips.</p>
      <div className="flex justify-center gap-2">
        <Link href="/trips" className="rounded-full bg-brand px-6 py-2 font-semibold text-white">Go to My Trips</Link>
        <button type="button" onClick={() => window.print()} className="rounded-full border border-line px-4 py-2 text-sm">🛂 Embassy confirmation (PDF)</button>
      </div>
    </section>
    <EmbassyConfirmation booking={done} hotel={hotel} roomName={room.name} />
    </>
  );

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold">Review your booking</h1>
      <section className="rounded-[22px] bg-surface p-4 shadow-sm text-sm">
        <p className="font-semibold">{hotel.name}</p>
        <p className="text-ink-muted">{room.name}</p>
        <p className="mt-2">{formatStayRange(checkIn, checkOut)} · {nights} nights · {travellers.adults + travellers.children} guests · {travellers.rooms} room</p>
        <p className="mt-2">{room.refundable ? "Free cancellation up to 48 hours before check-in." : "Non-refundable. No changes after booking."}</p>
      </section>
      <section className="rounded-[22px] bg-surface p-4 shadow-sm text-sm">
        <label className="block font-medium">Lead guest full name
          <input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" />
        </label>
        <p className="mt-1 text-xs text-ink-muted">Must match the passport of the person checking in.</p>
      </section>
      <section className="rounded-[22px] bg-surface p-4 shadow-sm text-sm">
        <div className="flex justify-between"><span>Public price</span><span className="line-through">{formatMoney(room.publicNightly * nights * travellers.rooms)}</span></div>
        <div className="flex justify-between text-base font-semibold"><span>Member total</span><span>{formatMoney(total)}</span></div>
        <p className="text-xs text-ink-muted">Includes taxes and fees.</p>
      </section>
      <button type="button" disabled={isLoading || name.trim().length < 3} onClick={confirm} className="w-full rounded-full bg-brand py-3 font-semibold text-white disabled:opacity-50">{isLoading ? "Booking…" : "Confirm booking"}</button>
    </div>
  );
};
