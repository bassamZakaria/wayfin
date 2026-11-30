"use client";

import Link from "next/link";
import { useAdminHotelsQuery } from "@wayfin/api";
import { formatMoney, savingPercent } from "@wayfin/core";
import { QueryState } from "@/components/QueryState";

export default function Hotels() {
  const { data: hotels = [], isLoading, error, refetch } = useAdminHotelsQuery();
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Hotels</h1>
      <QueryState isLoading={isLoading} error={error} onRetry={refetch} isEmpty={hotels.length === 0} empty="No hotels yet.">
        <table className="w-full overflow-hidden rounded-2xl bg-surface text-left text-sm shadow-sm">
          <thead className="bg-canvas text-xs uppercase text-ink-muted"><tr><th className="p-3">Hotel</th><th>Destination</th><th>Stars</th><th>From (member/night)</th><th>Saving</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody className="divide-y divide-line">{hotels.map((h) => {
            const [r] = h.rooms;
            return (
              <tr key={h.id}>
                <td className="p-3 font-medium">{h.name}</td>
                <td>{h.destinationId}</td>
                <td>{h.stars}★</td>
                <td>{r ? <>{formatMoney(r.memberNightly)} <span className="text-ink-muted line-through">{formatMoney(r.publicNightly)}</span></> : "—"}</td>
                <td>{r ? `${savingPercent(r.publicNightly, r.memberNightly)}%` : "—"}</td>
                <td><Link href={`/hotels/${h.id}`} className="text-brand underline">Edit<span className="sr-only"> {h.name}</span></Link></td>
              </tr>
            );
          })}</tbody>
        </table>
      </QueryState>
    </>
  );
}
