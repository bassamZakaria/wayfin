"use client";

import { useState } from "react";
import { formatMoney } from "@wayfin/core";
import type { Filters, SortKey } from "@wayfin/types";
import { Sheet } from "./Sheet";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "stars-desc", label: "Hotel star rating (highest first)" },
  { key: "price-asc", label: "Price (lowest first)" },
  { key: "price-desc", label: "Price (highest first)" },
  { key: "saving-desc", label: "Biggest member saving" },
];

const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-brand bg-brand-soft text-brand-dark" : "border-line bg-surface"}`}>{children}</button>
);

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

type Props = { open: boolean; onClose: () => void; value: Filters; bounds: { min: number; max: number } | null; onApply: (f: Filters) => void };

export const FiltersSheet = ({ open, onClose, value, bounds, onApply }: Props) => {
  const [f, setF] = useState<Filters>(value);
  const min = bounds?.min ?? 0, max = bounds?.max ?? 0;
  return (
    <Sheet open={open} onClose={onClose} label="Filters">
      <div className="space-y-5">
        <input aria-label="Search for hotels" placeholder="Search for hotels…" value={f.text ?? ""} onChange={(e) => setF({ ...f, text: e.target.value })} className="w-full rounded-xl border border-line bg-surface px-3 py-2" />
        <label className="block text-sm font-semibold">Sort by
          <select value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value as SortKey })} className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2 font-normal">
            {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </label>
        <fieldset><legend className="mb-2 text-sm font-semibold">Refund status</legend>
          <div className="flex gap-2">
            <Chip on={f.refund.includes("non-refundable")} onClick={() => setF({ ...f, refund: toggle(f.refund, "non-refundable") })}>Non-refundable</Chip>
            <Chip on={f.refund.includes("refundable")} onClick={() => setF({ ...f, refund: toggle(f.refund, "refundable") })}>Refundable</Chip>
          </div>
        </fieldset>
        <fieldset><legend className="mb-2 text-sm font-semibold">Hotel rating</legend>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((n) => <Chip key={n} on={f.stars.includes(n)} onClick={() => setF({ ...f, stars: toggle(f.stars, n) })}>{"★".repeat(n)}</Chip>)}
          </div>
        </fieldset>
        {bounds && (
          <fieldset><legend className="mb-2 text-sm font-semibold">Price range (total stay)</legend>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <label>Min {formatMoney(f.priceMin ?? min)}<input type="range" min={min} max={max} step={100} value={f.priceMin ?? min} onChange={(e) => setF({ ...f, priceMin: Math.min(Number(e.target.value), f.priceMax ?? max) })} className="w-full accent-brand" /></label>
              <label>Max {formatMoney(f.priceMax ?? max)}<input type="range" min={min} max={max} step={100} value={f.priceMax ?? max} onChange={(e) => setF({ ...f, priceMax: Math.max(Number(e.target.value), f.priceMin ?? min) })} className="w-full accent-brand" /></label>
            </div>
          </fieldset>
        )}
        <div className="flex justify-between pt-2">
          <button type="button" onClick={() => setF({ sort: "stars-desc", refund: [], stars: [] })} className="rounded-full border border-line px-5 py-2 text-sm">Clear</button>
          <button type="button" onClick={() => { onApply(f); onClose(); }} className="rounded-full bg-brand px-6 py-2 text-sm font-semibold text-white">Show results</button>
        </div>
      </div>
    </Sheet>
  );
};
