"use client";

import Link from "next/link";
import { useState } from "react";
import { useAdminDeletePackageMutation, useAdminPackagesQuery } from "@wayfin/api";
import { formatMoney } from "@wayfin/core";
import type { TravelPackageRecord } from "@wayfin/types";
import { QueryState } from "@/components/QueryState";
import { errorMessage } from "@/lib/errorMessage";

export default function Packages() {
  const { data = [], isLoading, error, refetch } = useAdminPackagesQuery();
  const [remove] = useAdminDeletePackageMutation();
  const [deletingId, setDeletingId] = useState<string>();
  const [failure, setFailure] = useState<string>();

  const onDelete = async (p: TravelPackageRecord) => {
    if (deletingId || !window.confirm(`Delete the package "${p.title.en}"? This cannot be undone.`)) return;
    setDeletingId(p.id);
    setFailure(undefined);
    try {
      await remove(p.id).unwrap();
    } catch (e) {
      setFailure(`${p.title.en}: ${errorMessage(e)}`);
    } finally {
      setDeletingId(undefined);
    }
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Packages</h1>
        <Link href="/packages/new" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">New package</Link>
      </div>
      {failure && <p role="alert" className="mb-4 rounded-xl bg-danger-soft p-3 text-sm text-danger-ink">Not deleted. {failure}</p>}
      <QueryState isLoading={isLoading} error={error} onRetry={refetch} isEmpty={data.length === 0} empty="No packages yet. Create the first one.">
        <table className="w-full rounded-2xl bg-surface text-left text-sm shadow-sm">
          <thead className="bg-canvas text-xs uppercase text-ink-muted"><tr><th className="p-3">Package</th><th>Hotel</th><th>Nights</th><th>Member total</th><th>Valid</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody className="divide-y divide-line">{data.map((p) => {
            const deleting = deletingId === p.id;
            return (
              <tr key={p.id} aria-busy={deleting}>
                <td className="p-3 font-medium">{p.title.en}</td><td>{p.hotelId}</td><td>{p.nights}</td>
                <td>{formatMoney(p.priceTotal)} <span className="text-ink-muted line-through">{formatMoney(p.publicTotal)}</span></td>
                <td>{p.validFrom} – {p.validTo}</td>
                <td className="space-x-3 py-2 pe-3 text-end">
                  <Link href={`/packages/${encodeURIComponent(p.id)}`} className="text-brand underline">Edit<span className="sr-only"> {p.title.en}</span></Link>
                  <button type="button" disabled={deleting} onClick={() => void onDelete(p)} className="text-danger underline disabled:opacity-50">
                    {deleting ? "Deleting…" : <>Delete<span className="sr-only"> {p.title.en}</span></>}
                  </button>
                </td>
              </tr>
            );
          })}</tbody>
        </table>
      </QueryState>
    </>
  );
}
