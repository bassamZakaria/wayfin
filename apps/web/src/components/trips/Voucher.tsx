"use client";

import { Alert, Box, Button, Grid, Paper, Stack, Typography } from "@mui/material";
import { Print } from "@mui/icons-material";
import { useLocale, useTranslations } from "next-intl";
import { skipToken } from "@reduxjs/toolkit/query";
import { formatIsoDate, nightsBetween } from "@wayfin/core";
import { useBookingQuery } from "@wayfin/api";
import { asLocale } from "@/i18n/routing";
import { ErrorRetry } from "../ErrorRetry";
import { Finn, FinnSays } from "../Finn";
import { ButtonLink } from "../links";
import { Loading } from "../Loading";
import { useMoney } from "../Money";
import { useAuth } from "../Providers";
import { SupportLink } from "../SupportLink";
import { BookingStatusChip } from "./TripsList";

export const Voucher = ({ id }: { id: string }) => {
  const t = useTranslations();
  const money = useMoney();
  const locale = asLocale(useLocale());
  const { user, ready } = useAuth();
  const { data: booking, isLoading, isError, error, refetch } = useBookingQuery(user ? id : skipToken);
  const fmt = (iso: string) => formatIsoDate(iso, locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  if (ready && !user) {
    return (
      <Stack sx={{ alignItems: "center", textAlign: "center", gap: 2, py: 6 }}>
        <Finn size={96} sleepy />
        <Typography>{t("trips.signIn")}</Typography>
        <ButtonLink href={`/welcome?next=${encodeURIComponent(`/trips/${id}`)}`} variant="contained">{t("profile.signIn")}</ButtonLink>
      </Stack>
    );
  }
  if (isError && error && "status" in error && error.status === 404) return <Alert severity="warning">{t("common.notFound")}</Alert>;
  if (isError) return <ErrorRetry onRetry={refetch} />;
  if (!ready || isLoading || !booking) return <Loading label={t("common.loading")} height={320} />;

  const rows = [
    [t("trip.bookingNumber"), booking.voucherCode],
    [t("trip.pin"), booking.pin],
    [t("trip.leadGuest"), booking.leadGuest],
    [t("trip.dates"), t("search.range", { start: fmt(booking.checkIn), end: fmt(booking.checkOut), nights: nightsBetween(booking.checkIn, booking.checkOut) })],
    [t("trip.guests"), t("search.partySummary", booking.travellers)],
  ];

  return (
    <Stack spacing={3} sx={{ maxWidth: 760 }}>
      <Stack direction="row" sx={{ alignItems: "center", gap: 2 }} className="no-print">
        <Finn size={56} />
        <Typography variant="h1" sx={{ fontSize: 28 }}>{t("trip.confirmed")}</Typography>
      </Stack>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 } }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
          <Box>
            <Typography variant="overline" color="text.secondary">{t("trip.embassy")}</Typography>
            <Typography variant="h2">{booking.hotelName ?? booking.hotelId}</Typography>
            {booking.roomName && <Typography variant="body2"><bdi>{booking.roomName}</bdi></Typography>}
          </Box>
          <BookingStatusChip status={booking.status} />
        </Stack>
        <Grid container spacing={2} component="dl" sx={{ m: 0 }}>
          {rows.map(([k, v]) => (
            <Grid key={k} size={{ xs: 12, sm: 6 }}>
              <Typography component="dt" variant="caption" color="text.secondary">{k}</Typography>
              <Typography component="dd" sx={{ m: 0, fontWeight: 600 }}><bdi>{v}</bdi></Typography>
            </Grid>
          ))}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography component="dt" variant="caption" color="text.secondary">{t("price.totalForStay")}</Typography>
            <Typography component="dd" sx={{ m: 0, fontWeight: 600 }}><bdi>{money(booking.total)}</bdi></Typography>
          </Grid>
        </Grid>
      </Paper>
      <Stack direction="row" sx={{ gap: 2, flexWrap: "wrap" }} className="no-print">
        <Button variant="contained" startIcon={<Print />} onClick={() => window.print()}>{t("trip.print")}</Button>
      </Stack>
      <Box className="no-print">
        <FinnSays>
          {t("hotel.help")}{" "}
          <SupportLink message={t("support.booking", { code: booking.voucherCode })} sx={{ fontWeight: 600 }} />
        </FinnSays>
      </Box>
    </Stack>
  );
};
