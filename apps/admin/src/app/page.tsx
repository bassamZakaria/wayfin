"use client";

import { useAllHotelsQuery, useBookingsQuery, useDestinationsQuery } from "@wayfin/api";
import { formatMoney } from "@wayfin/core";

const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="rounded-2xl bg-surface p-5 shadow-sm"><p className="text-sm text-ink-muted">{label}</p><p className="mt-1 text-3xl font-semibold">{value}</p></div>
);

export default function Dashboard() {
  const { data: hotels = [] } = useAllHotelsQuery();
  const { data: bookings = [] } = useBookingsQuery(undefined);
  const { data: destinations = [] } = useDestinationsQuery();
  const today = new Date().toISOString().slice(0, 10);
  const revenue = bookings.filter((b) => b.status === "confirmed").reduce((s, b) => s + b.total, 0);
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Bookings today" value={bookings.filter((b) => b.createdAt.startsWith(today)).length} />
        <Stat label="Booked revenue" value={formatMoney(revenue)} />
        <Stat label="Hotels live" value={hotels.length} />
        <Stat label="Destinations" value={destinations.length} />
      </div>
      <p className="mt-6 text-sm text-ink-muted">Members and conversion (guest → member) need the subscriptions collection; see docs/ROADMAP.md.</p>
    </>
  );
}
