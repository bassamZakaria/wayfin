"use client";

import Link from "next/link";
import { useAllHotelsQuery, useBookingsQuery } from "@wayfin/api";
import { formatMoney, formatStayRange } from "@wayfin/core";
import { Finn } from "@/components/Finn";
import { useAuth } from "@/components/Providers";

export default function TripsPage() {
  const { user } = useAuth();
  const { data: bookings = [], isLoading } = useBookingsQuery(user?.uid, { skip: !user });
  const { data: hotels = [] } = useAllHotelsQuery();
  const name = (id: string) => hotels.find((h) => h.id === id)?.name ?? "Hotel";

  return (
    <>
      <h1 className="text-2xl font-semibold">My Trips</h1>
      {!isLoading && bookings.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-2 text-center">
          <Finn size={110} sleepy />
          <h2 className="mt-2 text-lg font-semibold">No trips yet</h2>
          <p className="text-sm text-ink-muted">Your next adventure awaits…</p>
          <Link href="/" className="mt-3 rounded-full border border-ink px-6 py-2 text-sm font-semibold">Start exploring</Link>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {bookings.map((b) => (
            <li key={b.id} className="rounded-[22px] bg-surface p-4 shadow-sm">
              <div className="flex justify-between"><p className="font-semibold">{name(b.hotelId)}</p><span className="text-xs capitalize text-success">{b.status}</span></div>
              <p className="text-sm text-ink-muted">{formatStayRange(b.checkIn, b.checkOut)} · {formatMoney(b.total)}</p>
              <p className="mt-2 font-mono text-sm">Voucher {b.voucherCode}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
