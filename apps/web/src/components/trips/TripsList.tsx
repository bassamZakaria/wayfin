"use client";

import { Box, Card, CardActionArea, Chip, Stack, Tab, Tabs, Typography, type ChipProps } from "@mui/material";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { formatIsoDate, nightsBetween } from "@wayfin/core";
import { localToday } from "@/lib/today";
import { useBookingsQuery } from "@wayfin/api";
import { BookingStatus } from "@wayfin/types";
import { Link } from "@/i18n/navigation";
import { asLocale } from "@/i18n/routing";
import { ErrorRetry } from "../ErrorRetry";
import { Finn } from "../Finn";
import { ButtonLink } from "../links";
import { Loading } from "../Loading";
import { useMoney } from "../Money";
import { useAuth } from "../Providers";

enum TripTab { Upcoming = "upcoming", Past = "past" }

const STATUS_KEYS = {
  [BookingStatus.enum.confirmed]: "statusConfirmed", [BookingStatus.enum.cancelled]: "statusCancelled", [BookingStatus.enum.refunded]: "statusRefunded",
} as const satisfies Record<BookingStatus, string>;

export const statusKey = (s: BookingStatus) => STATUS_KEYS[s];

export const BookingStatusChip = ({ status, size }: { status: BookingStatus; size?: ChipProps["size"] }) => {
  const t = useTranslations("trip");
  return <Chip size={size} label={t(statusKey(status))} color={status === BookingStatus.enum.confirmed ? "success" : "default"} />;
};

export const TripsList = ({ today = localToday() }: { today?: string }) => {
  const t = useTranslations();
  const money = useMoney();
  const locale = asLocale(useLocale());
  const { user, ready } = useAuth();
  const [tab, setTab] = useState(TripTab.Upcoming);
  const { data, isLoading, isError, refetch } = useBookingsQuery(user ? user.uid : skipToken);
  const fmt = (iso: string) => formatIsoDate(iso, locale, { day: "numeric", month: "short", year: "numeric" });

  if (ready && !user) {
    return (
      <Stack sx={{ alignItems: "center", textAlign: "center", gap: 2, py: 6 }}>
        <Finn size={96} sleepy />
        <Typography>{t("trips.signIn")}</Typography>
        <ButtonLink href="/welcome?next=/trips" variant="contained">{t("profile.signIn")}</ButtonLink>
      </Stack>
    );
  }
  if (isError) return <ErrorRetry onRetry={refetch} />;
  if (!ready || isLoading || !data) return <Loading label={t("common.loading")} height={200} />;

  if (data.length === 0) {
    return (
      <Stack sx={{ alignItems: "center", textAlign: "center", gap: 1.5, py: 6 }}>
        <Finn size={110} sleepy />
        <Typography variant="h2">{t("trips.empty")}</Typography>
        <Typography color="text.secondary">{t("trips.emptyBody")}</Typography>
        <ButtonLink href="/" variant="contained" size="large">{t("trips.start")}</ButtonLink>
      </Stack>
    );
  }

  const list = data.filter((b) => (tab === TripTab.Upcoming ? b.checkOut >= today : b.checkOut < today)).sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  return (
    <Stack spacing={2}>
      <Tabs value={tab} onChange={(_e, v: TripTab) => setTab(v)}>
        <Tab value={TripTab.Upcoming} label={t("trips.upcoming")} />
        <Tab value={TripTab.Past} label={t("trips.past")} />
      </Tabs>
      {list.length === 0 && <Typography color="text.secondary">{t("trips.noneInTab")}</Typography>}
      {list.map((b) => (
        <Card key={b.id}>
          <CardActionArea component={Link} href={`/trips/${b.id}`} sx={{ p: 2 }}>
            <Stack direction="row" sx={{ justifyContent: "space-between", gap: 2 }}>
              <Box>
                <Typography sx={{ fontWeight: 600 }}>{b.hotelName ?? b.hotelId}</Typography>
                <Typography variant="body2" color="text.secondary">{t("search.range", { start: fmt(b.checkIn), end: fmt(b.checkOut), nights: nightsBetween(b.checkIn, b.checkOut) })}</Typography>
                <Typography variant="caption" color="text.secondary">{t("trip.bookingNumber")}: <bdi>{b.voucherCode}</bdi></Typography>
              </Box>
              <Stack sx={{ alignItems: "flex-end", gap: 1 }}>
                <BookingStatusChip size="small" status={b.status} />
                <Typography sx={{ fontWeight: 600 }}><bdi>{money(b.total)}</bdi></Typography>
              </Stack>
            </Stack>
          </CardActionArea>
        </Card>
      ))}
    </Stack>
  );
};
