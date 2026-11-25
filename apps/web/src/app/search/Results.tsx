"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { searchActions, useAppDispatch, useAppSelector, useSearchHotelsQuery } from "@wayfin/api";
import { applyFilters, formatStayRange, priceBounds } from "@wayfin/core";
import { FiltersSheet } from "@/components/FiltersSheet";
import { HotelCard, HotelCardSkeleton } from "@/components/HotelCard";
import { SearchWizard } from "@/components/SearchWizard";
import { fromSearchParams } from "@/lib/searchParams";

export const Results = () => {
  const params = useSearchParams();
  const q = fromSearchParams(new URLSearchParams(params.toString()));
  const dispatch = useAppDispatch();
  const filters = useAppSelector((s) => s.search.filters);
  const isMember = useAppSelector((s) => s.session.plan !== "free");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const { data = [], isFetching, isError } = useSearchHotelsQuery(q!, { skip: !q });
  const shown = useMemo(() => applyFilters(data, filters), [data, filters]);

  if (!q) return <p>Start a search from <Link className="text-brand underline" href="/">Home</Link>.</p>;
  const guests = q.travellers.adults + q.travellers.children;

  return (
    <>
      <div className="sticky top-2 z-20 flex items-center gap-2">
        <Link href="/" aria-label="Back" className="grid h-10 w-10 place-items-center rounded-full bg-surface shadow">‹</Link>
        <button type="button" onClick={() => setWizardOpen(true)} className="flex-1 rounded-full bg-surface px-4 py-2 text-center shadow">
          <span className="block text-sm font-semibold">{q.label ?? "Your search"}</span>
          <span className="block text-xs text-ink-muted">{formatStayRange(q.checkIn, q.checkOut)} · {guests} guest{guests > 1 ? "s" : ""} · {q.travellers.rooms} room</span>
        </button>
        <button type="button" onClick={() => setFiltersOpen(true)} aria-label="Filters and sort" className="grid h-10 w-10 place-items-center rounded-full bg-surface shadow">☰</button>
      </div>

      <h1 className="sr-only">Hotels in {q.label}</h1>
      <div className="mt-4 flex items-center justify-between rounded-2xl bg-brand-soft px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-brand-dark">🛂 Visa-ready</p>
          <p className="text-xs text-ink-muted">Free cancellation only, plus an embassy-ready confirmation.</p>
        </div>
        <button type="button" role="switch" aria-checked={!!filters.visaReady} aria-label="Visa-ready mode"
          onClick={() => dispatch(searchActions.setFilters({ visaReady: !filters.visaReady }))}
          className={`relative h-7 w-12 rounded-full transition ${filters.visaReady ? "bg-brand" : "bg-line"}`}>
          <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${filters.visaReady ? "left-6" : "left-1"}`} />
        </button>
      </div>
      {isError && <p role="alert" className="mt-6 text-danger">Something went wrong. Pull to refresh or try again.</p>}
      <p className="mt-4 text-sm text-ink-muted" aria-live="polite">{isFetching ? "Finding member prices…" : `${shown.length} hotels`}</p>
      <div className="mt-3 grid gap-5 md:grid-cols-2">
        {isFetching ? Array.from({ length: 4 }, (_, i) => <HotelCardSkeleton key={i} />)
          : shown.map((o) => (
              <HotelCard key={o.hotel.id} offer={o} isMember={isMember}
                href={`/hotels/${o.hotel.id}?${new URLSearchParams({ room: o.room.id, ...(filters.visaReady ? { visa: "1" } : {}), in: q.checkIn, out: q.checkOut, a: String(q.travellers.adults), c: String(q.travellers.children), r: String(q.travellers.rooms) })}`} />
            ))}
      </div>
      {!isFetching && shown.length === 0 && <p className="mt-8 text-center text-ink-muted">No hotels match these filters. <button className="text-brand underline" onClick={() => dispatch(searchActions.clearFilters())}>Clear filters</button></p>}

      <FiltersSheet key={String(filtersOpen)} open={filtersOpen} onClose={() => setFiltersOpen(false)} value={filters} bounds={priceBounds(data)} onApply={(f) => dispatch(searchActions.setFilters(f))} />
      <SearchWizard open={wizardOpen} onClose={() => setWizardOpen(false)} />
    </>
  );
};
