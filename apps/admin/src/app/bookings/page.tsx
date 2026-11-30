"use client";

import { useState } from "react";
import { useAdminBookingsQuery, useAdminSetBookingStatusMutation } from "@wayfin/api";
import { formatMoney, formatStayRange } from "@wayfin/core";
import { BookingStatus, type Booking } from "@wayfin/types";
import { QueryState } from "@/components/QueryState";
import { errorMessage } from "@/lib/errorMessage";

const STATUS_LABEL: Record<BookingStatus, string> = {
  [BookingStatus.enum.confirmed]: "Confirmed",
  [BookingStatus.enum.cancelled]: "Cancelled",
  [BookingStatus.enum.refunded]: "Refunded",
};

export default function Bookings() {
  const { data = [], isLoading, error, refetch } = useAdminBookingsQuery();
  const [update] = useAdminSetBookingStatusMutation();
  const [pending, setPending] = useState<{ id: string; status: BookingStatus }>();
  const [failure, setFailure] = useState<string>();

  const onChange = async (b: Booking, value: string) => {
    const status = BookingStatus.safeParse(value);
    if (!status.success) return;
    if (pending) return setFailure(`${b.voucherCode}: another booking is still saving, try again in a moment.`);
    setPending({ id: b.id, status: status.data });
    setFailure(undefined);
    try {
      await update({ id: b.id, status: status.data }).unwrap();
    } catch (e) {
      setFailure(`${b.voucherCode}: ${errorMessage(e)}`);
    } finally {
      setPending(undefined);
    }
  };

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Bookings</h1>
      {failure && <p role="alert" className="mb-4 rounded-xl bg-danger-soft p-3 text-sm text-danger-ink">Status not changed. {failure}</p>}
      <QueryState isLoading={isLoading} error={error} onRetry={refetch} isEmpty={data.length === 0} empty="No bookings yet.">
        <table className="w-full rounded-2xl bg-surface text-left text-sm shadow-sm">
          <thead className="bg-canvas text-xs uppercase text-ink-muted"><tr><th className="p-3">Voucher</th><th>Hotel</th><th>Guest</th><th>Stay</th><th>Total</th><th>Status</th></tr></thead>
          <tbody className="divide-y divide-line">{data.map((b) => {
            const saving = pending?.id === b.id ? pending : undefined;
            return (
              <tr key={b.id} aria-busy={!!saving}>
                <td className="p-3 font-mono">{b.voucherCode}</td><td>{b.hotelName ?? b.hotelId}</td><td>{b.leadGuest}</td>
                <td>{formatStayRange(b.checkIn, b.checkOut)}</td><td>{formatMoney(b.total)}</td>
                <td className="py-2">
                  <select aria-label={`Status for ${b.voucherCode}`} value={saving?.status ?? b.status} disabled={!!saving} onChange={(e) => void onChange(b, e.target.value)} className="rounded border border-line px-2 py-1 disabled:opacity-50">
                    {BookingStatus.options.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                  </select>
                  {saving && <span role="status" className="ms-2 text-xs text-ink-muted">Saving…</span>}
                </td>
              </tr>
            );
          })}</tbody>
        </table>
      </QueryState>
    </>
  );
}
