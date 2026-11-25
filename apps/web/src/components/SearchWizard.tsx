"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { searchActions, useAppDispatch, useAppSelector, useSuggestPlacesQuery } from "@wayfin/api";
import { formatStayRange, nightsBetween } from "@wayfin/core";
import type { Travellers } from "@wayfin/types";
import { toSearchUrl } from "@/lib/searchParams";
import { useAuth } from "./Providers";
import { Calendar } from "./Calendar";
import { FinnSays } from "./Finn";
import { Sheet } from "./Sheet";

type Step = "where" | "when" | "who";
const PROMPTS: Record<Step, string> = { where: "Where would you like to go?", when: "Let's set your dates.", who: "Who is travelling with you?" };
const flag = (cc: string) => String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)));

const Stepper = ({ label, hint, value, min, max, onChange, note }: { label: string; hint: string; value: number; min: number; max: number; onChange: (n: number) => void; note?: string }) => (
  <div className="flex items-center justify-between py-2">
    <div>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-xs text-ink-muted">{note ?? hint}</p>
    </div>
    <div className="flex items-center gap-3">
      <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="h-8 w-8 rounded-full border border-line disabled:opacity-30">−</button>
      <span className="w-4 text-center tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="h-8 w-8 rounded-full border border-line disabled:opacity-30">+</button>
    </div>
  </div>
);

export const SearchWizard = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const s = useAppSelector((st) => st.search);
  const [step, setStep] = useState<Step>("where");
  const [text, setText] = useState("");
  const { data: suggestions = [] } = useSuggestPlacesQuery(text, { skip: text.trim().length < 2 });
  const isGuest = !user || user.isAnonymous;

  const setTravellers = (t: Partial<Travellers>) => dispatch(searchActions.setTravellers({ ...s.travellers, ...t }));
  const canNext = step === "where" ? !!s.destinationId : step === "when" ? !!s.checkIn && !!s.checkOut : s.travellers.adults > 0;

  const next = () => {
    if (step === "where") return setStep("when");
    if (step === "when") return setStep("who");
    if (s.destinationId && s.checkIn && s.checkOut) {
      onClose();
      router.push(toSearchUrl({ destinationId: s.destinationId, checkIn: s.checkIn, checkOut: s.checkOut, travellers: s.travellers }, s.destinationLabel));
    }
  };

  const row = (id: Step, label: string, value: string | undefined, placeholder: string) => (
    <button type="button" onClick={() => setStep(id)} className="flex w-full items-center justify-between rounded-2xl bg-surface px-4 py-3 text-left text-sm shadow-sm">
      <span className="text-ink-muted">{label}</span>
      <span className={value ? "font-medium" : "text-brand"}>{value ?? placeholder}</span>
    </button>
  );

  return (
    <Sheet open={open} onClose={onClose} label="Search hotels">
      <div className="mb-4 flex items-start justify-between gap-4">
        <FinnSays>{PROMPTS[step]}</FinnSays>
        <button type="button" onClick={onClose} aria-label="Close search" className="text-xl text-ink-muted">×</button>
      </div>

      <div className="space-y-3">
        {step === "where" ? (
          <section className="rounded-2xl bg-surface p-4 shadow-sm">
            <h2 className="mb-3 text-xl font-semibold">Where</h2>
            <input autoFocus aria-label="Destination" value={text} onChange={(e) => setText(e.target.value)} placeholder="Find a hotel or destination"
              className="w-full rounded-xl border border-line px-3 py-2 outline-none focus:border-brand" role="combobox" aria-expanded={suggestions.length > 0} aria-controls="place-list" />
            <ul id="place-list" role="listbox" className="mt-2 divide-y divide-line">
              {suggestions.map((p) => (
                <li key={p.id} role="option" aria-selected={s.destinationId === p.destinationId && s.destinationLabel === p.label}
                  onClick={() => { dispatch(searchActions.setWhere({ id: p.destinationId, label: p.label })); setText(p.label); setStep("when"); }}
                  className="flex cursor-pointer items-center gap-3 py-2 hover:bg-canvas">
                  <span aria-hidden="true" className="text-xl">{p.kind === "city" ? flag(p.countryCode) : "🏨"}</span>
                  <span><span className="block text-sm">{p.label}</span><span className="block text-xs text-ink-muted">{p.sublabel}</span></span>
                </li>
              ))}
            </ul>
          </section>
        ) : row("where", "Where", s.destinationLabel, "Add destination")}

        {step === "when" ? (
          <section className="rounded-2xl bg-surface p-4 shadow-sm">
            <h2 className="mb-3 text-xl font-semibold">When</h2>
            <Calendar checkIn={s.checkIn} checkOut={s.checkOut} onChange={(r) => r.checkIn && dispatch(searchActions.setDates({ checkIn: r.checkIn, checkOut: r.checkOut ?? "" }))} />
          </section>
        ) : row("when", "When", s.checkIn && s.checkOut ? `${formatStayRange(s.checkIn, s.checkOut)} · ${nightsBetween(s.checkIn, s.checkOut)} nights` : undefined, "Add dates")}

        {step === "who" ? (
          <section className="rounded-2xl bg-surface p-4 shadow-sm">
            <h2 className="mb-1 text-xl font-semibold">Travellers</h2>
            <Stepper label="Adults" hint="12+" value={s.travellers.adults} min={1} max={8} onChange={(adults) => setTravellers({ adults })} />
            <Stepper label="Children" hint="0 to 12" value={s.travellers.children} min={0} max={6} onChange={(children) => setTravellers({ children })} />
            <Stepper label="Rooms" hint="" value={s.travellers.rooms} min={1} max={isGuest ? 1 : 4} onChange={(rooms) => setTravellers({ rooms })} note={isGuest ? "More rooms need an account" : undefined} />
          </section>
        ) : row("who", "Travellers", `${s.travellers.adults + s.travellers.children} guest${s.travellers.adults + s.travellers.children > 1 ? "s" : ""} · ${s.travellers.rooms} room`, "Add guests")}
      </div>

      <div className="sticky bottom-0 mt-5 flex justify-between bg-canvas pt-3">
        <button type="button" onClick={() => { dispatch(searchActions.clearSearch()); setText(""); setStep("where"); }} className="rounded-full border border-line px-5 py-2 text-sm">Clear</button>
        <button type="button" disabled={!canNext} onClick={next} className="rounded-full bg-brand px-7 py-2 text-sm font-semibold text-white disabled:opacity-40">
          {step === "who" ? "Search" : "Next"}
        </button>
      </div>
    </Sheet>
  );
};
