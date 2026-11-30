"use client";

import { useAdminBookingsQuery, useAdminMembersQuery } from "@wayfin/api";
import { formatMoney } from "@wayfin/core";
import { BookingStatus, Plan } from "@wayfin/types";
import { QueryState } from "@/components/QueryState";

const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="rounded-2xl bg-surface p-5 shadow-sm"><p className="text-sm text-ink-muted">{label}</p><p className="mt-1 text-3xl font-semibold">{value}</p></div>
);

export default function Dashboard() {
  const bookings = useAdminBookingsQuery();
  const members = useAdminMembersQuery();
  const rows = bookings.data ?? [];
  const people = members.data ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const revenue = rows.filter((b) => b.status === BookingStatus.enum.confirmed).reduce((s, b) => s + b.total, 0);
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
      <QueryState isLoading={bookings.isLoading || members.isLoading} error={bookings.error ?? members.error} onRetry={() => { void bookings.refetch(); void members.refetch(); }}>
        <div className="grid gap-4 md:grid-cols-4">
          <Stat label="Bookings today" value={rows.filter((b) => b.createdAt.startsWith(today)).length} />
          <Stat label="Booked revenue" value={formatMoney(revenue)} />
          <Stat label="Members" value={people.length} />
          <Stat label="Paying members" value={people.filter((m) => m.plan !== Plan.enum.free).length} />
        </div>
      </QueryState>
    </>
  );
}
