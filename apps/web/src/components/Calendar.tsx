"use client";

import { useMemo, useState } from "react";

const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n));
const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

type Props = { checkIn?: string; checkOut?: string; onChange: (r: { checkIn?: string; checkOut?: string }) => void; months?: number };

/** Month-by-month range picker. First tap = check-in, second tap after it = check-out. */
export const Calendar = ({ checkIn, checkOut, onChange, months = 3 }: Props) => {
  const today = useMemo(() => { const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); }, []);
  const [hover, setHover] = useState<string>();

  const pick = (day: string) => {
    if (!checkIn || checkOut || day <= checkIn) onChange({ checkIn: day, checkOut: undefined });
    else onChange({ checkIn, checkOut: day });
  };

  return (
    <div className="space-y-6">
      {Array.from({ length: months }, (_, m) => {
        const first = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + m, 1));
        const offset = (first.getUTCDay() + 6) % 7;
        const daysIn = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
        const title = first.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
        return (
          <section key={m} aria-label={title}>
            <h3 className="mb-2 text-sm font-semibold">{title}</h3>
            <div className="grid grid-cols-7 gap-y-1 text-center text-xs text-ink-muted">
              {WEEKDAYS.map((w, i) => <span key={i} aria-hidden="true">{w}</span>)}
              {Array.from({ length: offset }, (_, i) => <span key={`e${i}`} />)}
              {Array.from({ length: daysIn }, (_, i) => {
                const d = iso(addDays(first, i));
                const past = d < iso(today);
                const end = checkOut ?? (checkIn && hover && hover > checkIn ? hover : undefined);
                const edge = d === checkIn || d === checkOut;
                const between = !!checkIn && !!end && d > checkIn && d < end;
                const role = !checkIn || checkOut || d <= checkIn ? "check-in" : "check-out";
                return (
                  <button key={d} type="button" disabled={past} onClick={() => pick(d)} onMouseEnter={() => setHover(d)}
                    aria-pressed={edge} aria-label={`Choose ${d} as ${role}`}
                    className={`mx-auto grid h-9 w-full place-items-center text-sm disabled:opacity-30 ${between ? "bg-brand-soft" : ""} ${edge ? "rounded-full bg-brand font-semibold text-white" : "rounded-full text-ink hover:bg-line"}`}>
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
