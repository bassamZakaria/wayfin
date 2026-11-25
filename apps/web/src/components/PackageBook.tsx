"use client";

import { Button, Stack, TextField } from "@mui/material";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { addDays } from "@wayfin/core";
import type { TravelPackage } from "@wayfin/types";
import { useRouter } from "@/i18n/navigation";
import { toBookUrl } from "@/lib/searchParams";
import { localToday } from "@/lib/today";

const ADULTS = 2;

export const PackageBook = ({ p }: { p: TravelPackage }) => {
  const t = useTranslations();
  const router = useRouter();
  const [first, setFirst] = useState(p.validFrom);
  const [checkIn, setCheckIn] = useState(p.validFrom);
  useEffect(() => {
    const today = localToday();
    const start = p.validFrom > today ? p.validFrom : today;
    setFirst(start);
    setCheckIn(start);
  }, [p.validFrom]);
  const valid = checkIn >= first && checkIn <= p.validTo;
  const book = () => router.push(toBookUrl(p.hotelId, {
    destinationId: p.destinationId, checkIn, checkOut: addDays(checkIn, p.nights), travellers: { adults: ADULTS, children: 0, rooms: 1 },
  }, { package: p.id }));
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
      <TextField type="date" label={t("search.checkIn")} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} slotProps={{ htmlInput: { min: first, max: p.validTo }, inputLabel: { shrink: true } }} error={!valid} />
      <Button variant="contained" size="large" onClick={book} disabled={!valid}>{t("packages.book")}</Button>
    </Stack>
  );
};
