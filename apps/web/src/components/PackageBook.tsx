"use client";

import { Button, Stack, TextField } from "@mui/material";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { addDays } from "@wayfin/core";
import type { TravelPackage } from "@wayfin/types";
import { useRouter } from "@/i18n/navigation";

const ADULTS = 2;

export const PackageBook = ({ p, today = new Date().toISOString().slice(0, 10) }: { p: TravelPackage; today?: string }) => {
  const t = useTranslations();
  const router = useRouter();
  const first = p.validFrom > today ? p.validFrom : today;
  const [checkIn, setCheckIn] = useState(first);
  const valid = checkIn >= first && checkIn <= p.validTo;
  const book = () => {
    const q = new URLSearchParams({ package: p.id, in: checkIn, out: addDays(checkIn, p.nights), a: String(ADULTS), c: "0", r: "1" });
    router.push(`/book/${p.hotelId}?${q.toString()}`);
  };
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
      <TextField type="date" label={t("search.checkIn")} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} slotProps={{ htmlInput: { min: first, max: p.validTo }, inputLabel: { shrink: true } }} error={!valid} />
      <Button variant="contained" size="large" onClick={book} disabled={!valid}>{t("packages.book")}</Button>
    </Stack>
  );
};
