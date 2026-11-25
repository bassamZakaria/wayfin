"use client";

import Link from "next/link";
import { useAllHotelsQuery, useDestinationsQuery } from "@wayfin/api";
import { formatMoney, savingPercent } from "@wayfin/core";

export default function Hotels() {
  const { data: hotels = [], isLoading } = useAllHotelsQuery();
  const { data: dests = [] } = useDestinationsQuery();
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Hotels</h1>
      {isLoading ? <p>Loading…</p> : (
        <table className="w-full overflow-hidden rounded-2xl bg-surface text-left text-sm shadow-sm">
          <thead className="bg-canvas text-xs uppercase text-ink-muted"><tr><th className="p-3">Hotel</th><th>City</th><th>Stars</th><th>From (member/night)</th><th>Saving</th><th /></tr></thead>
          <tbody className="divide-y divide-line">{hotels.map((h) => {
            const r = h.rooms[0]!;
            return (
              <tr key={h.id}>
                <td className="p-3 font-medium">{h.name}</td>
                <td>{dests.find((d) => d.id === h.destinationId)?.city}</td>
                <td>{h.stars}★</td>
                <td>{formatMoney(r.memberNightly)} <span className="text-ink-muted line-through">{formatMoney(r.publicNightly)}</span></td>
                <td>{savingPercent(r.publicNightly, r.memberNightly)}%</td>
                <td><Link href={`/hotels/${h.id}`} className="text-brand underline">Edit</Link></td>
              </tr>
            );
          })}</tbody>
        </table>
      )}
    </>
  );
}
