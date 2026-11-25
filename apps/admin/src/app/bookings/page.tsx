"use client";

import { useBookingsQuery, useUpdateBookingStatusMutation } from "@wayfin/api";
import { formatMoney, formatStayRange } from "@wayfin/core";
import type { Booking } from "@wayfin/types";

export default function Bookings() {
  const { data = [], isLoading } = useBookingsQuery(undefined);
  const [update] = useUpdateBookingStatusMutation();
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Bookings</h1>
      {isLoading ? <p>Loading…</p> : data.length === 0 ? <p className="text-ink-muted">No bookings yet. In mock mode, bookings made in the web app live in that browser tab only; connect Firebase to share them.</p> : (
        <table className="w-full rounded-2xl bg-surface text-left text-sm shadow-sm">
          <thead className="bg-canvas text-xs uppercase text-ink-muted"><tr><th className="p-3">Voucher</th><th>Hotel</th><th>Stay</th><th>Total</th><th>Status</th></tr></thead>
          <tbody className="divide-y divide-line">{data.map((b) => (
            <tr key={b.id}>
              <td className="p-3 font-mono">{b.voucherCode}</td><td>{b.hotelId}</td><td>{formatStayRange(b.checkIn, b.checkOut)}</td><td>{formatMoney(b.total)}</td>
              <td><select aria-label={`Status for ${b.voucherCode}`} value={b.status} onChange={(e) => update({ id: b.id, status: e.target.value as Booking["status"] })} className="rounded border border-line px-2 py-1">
                <option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option><option value="refunded">Refunded</option></select></td>
            </tr>))}</tbody>
        </table>
      )}
    </>
  );
}
