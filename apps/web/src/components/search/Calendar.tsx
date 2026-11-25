"use client";

import { Box, IconButton, Stack, Typography } from "@mui/material";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { addDays, formatIsoDate, monthGrid } from "@wayfin/core";
import { Locale, MAX_STAY_NIGHTS } from "@wayfin/types";
import { asLocale } from "@/i18n/routing";
import { DirIcon } from "../DirIcon";

const SATURDAY = 6;
const SUNDAY = 0;
const DAYS_IN_WEEK = 7;
const MONTHS_IN_YEAR = 12;

enum Picking { CheckIn = "checkIn", CheckOut = "checkOut" }

type Props = { today: string; checkIn?: string; checkOut?: string; autoFocus?: boolean; onChange: (range: { checkIn: string; checkOut?: string }) => void };

export const Calendar = ({ today, checkIn, checkOut, autoFocus, onChange }: Props) => {
  const t = useTranslations("search");
  const locale = asLocale(useLocale());
  const weekStart = locale === Locale.Ar ? SATURDAY : SUNDAY;
  const start = new Date(`${checkIn ?? today}T00:00:00Z`);
  const [view, setView] = useState({ year: start.getUTCFullYear(), month: start.getUTCMonth() });
  const grid = monthGrid(view.year, view.month, weekStart);
  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => formatIsoDate(iso, locale, opts);
  const focusTarget = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { if (autoFocus) focusTarget.current?.focus(); }, [autoFocus]);
  const focusIso = checkIn && checkIn >= today ? checkIn : today;
  const weekdays = Array.from({ length: DAYS_IN_WEEK }, (_, i) => {
    const d = new Date(Date.UTC(2026, 10, 1 + ((weekStart + i) % DAYS_IN_WEEK)));
    const iso = d.toISOString().slice(0, 10);
    return { short: fmt(iso, { weekday: "narrow" }), long: fmt(iso, { weekday: "long" }) };
  });
  const move = (delta: number) => setView(({ year, month }) => {
    const m = month + delta;
    return { year: year + Math.floor(m / MONTHS_IN_YEAR), month: ((m % MONTHS_IN_YEAR) + MONTHS_IN_YEAR) % MONTHS_IN_YEAR };
  });
  const picking = checkIn && !checkOut ? Picking.CheckOut : Picking.CheckIn;
  const lastCheckOut = picking === Picking.CheckOut && checkIn ? addDays(checkIn, MAX_STAY_NIGHTS) : null;
  const pick = (iso: string) => (picking === Picking.CheckOut && checkIn && iso > checkIn ? onChange({ checkIn, checkOut: iso }) : onChange({ checkIn: iso }));
  const weeks = Array.from({ length: Math.ceil(grid.length / DAYS_IN_WEEK) }, (_, w) => grid.slice(w * DAYS_IN_WEEK, w * DAYS_IN_WEEK + DAYS_IN_WEEK));
  const isCurrentMonth = `${view.year}-${String(view.month + 1).padStart(2, "0")}` <= today.slice(0, 7);

  // shortcut: every day is a Tab stop, add roving tabindex + arrow keys if usability testing asks for it
  return (
    <Box sx={{ bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: 3.5, p: 1.5 }}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 1 }}>
        <IconButton onClick={() => move(-1)} disabled={isCurrentMonth} aria-label={t("prevMonth")} size="small"><DirIcon icon={ChevronLeft} /></IconButton>
        <Typography component="h2" sx={{ fontWeight: 600 }} aria-live="polite">{fmt(`${view.year}-${String(view.month + 1).padStart(2, "0")}-01`, { month: "long", year: "numeric" })}</Typography>
        <IconButton onClick={() => move(1)} aria-label={t("nextMonth")} size="small"><DirIcon icon={ChevronRight} /></IconButton>
      </Stack>
      <Box component="table" sx={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed", textAlign: "center" }}>
        <thead>
          <tr>{weekdays.map((d) => <Box component="th" key={d.long} scope="col" aria-label={d.long} sx={{ fontSize: 12, color: "text.secondary", fontWeight: 500, pb: 0.5 }}>{d.short}</Box>)}</tr>
        </thead>
        <tbody>
          {weeks.map((week, wi) => (
            <tr key={wi}>
              {week.map((iso, di) => {
                if (!iso) return <td key={`e${di}`} />;
                const edge = iso === checkIn || iso === checkOut;
                const inside = !!checkIn && !!checkOut && iso > checkIn && iso < checkOut;
                const past = iso < today || (!!lastCheckOut && iso > lastCheckOut);
                const role = picking === Picking.CheckOut && checkIn && iso > checkIn ? t("checkOut") : t("checkIn");
                return (
                  <Box component="td" key={iso} sx={{ p: 0.25 }}>
                    <Box
                      component="button"
                      ref={iso === focusIso ? focusTarget : undefined}
                      type="button"
                      disabled={past}
                      onClick={() => pick(iso)}
                      aria-pressed={edge}
                      aria-label={t("chooseDay", { date: fmt(iso, { weekday: "long", month: "long", day: "numeric", year: "numeric" }), role })}
                      sx={{
                        width: "100%", aspectRatio: "1", maxWidth: 40, border: 0, borderRadius: "50%", font: "inherit", fontSize: 13, cursor: past ? "default" : "pointer",
                        bgcolor: edge ? "primary.main" : inside ? "secondary.light" : "transparent", color: edge ? "primary.contrastText" : past ? "text.disabled" : "text.primary",
                        "&:hover:not(:disabled)": { bgcolor: edge ? "primary.dark" : "secondary.light" },
                      }}
                    >
                      {Number(iso.slice(8))}
                    </Box>
                  </Box>
                );
              })}
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  );
};
