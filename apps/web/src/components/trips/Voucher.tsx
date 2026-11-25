"use client";

import { Alert, Box, Button, Chip, Grid, Paper, Skeleton, Stack, Typography } from "@mui/material";
import { Print } from "@mui/icons-material";
import { useLocale, useTranslations } from "next-intl";
import { skipToken } from "@reduxjs/toolkit/query";
import { localeTag } from "@wayfin/core";
import { useBookingsQuery } from "@wayfin/api";
import { asLocale } from "@/i18n/routing";
import { supportWhatsApp } from "@/lib/backend";
import { Finn, FinnSays } from "../Finn";
import { useMoney } from "../Money";
import { useAuth } from "../Providers";
import { statusKey } from "./TripsList";

export const Voucher = ({ id }: { id: string }) => {
  const t = useTranslations();
  const money = useMoney();
  const locale = asLocale(useLocale());
  const { user, ready } = useAuth();
  const { data, isLoading } = useBookingsQuery(user ? user.uid : skipToken);
  const booking = data?.find((b) => b.id === id);
  const fmt = (iso: string) => new Intl.DateTimeFormat(localeTag(locale), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

  if (!ready || isLoading) return <Skeleton variant="rounded" height={320} />;
  if (!booking) return <Alert severity="warning">{t("common.notFound")}</Alert>;

  const rows = [
    [t("trip.bookingNumber"), booking.voucherCode],
    [t("trip.pin"), booking.pin],
    [t("trip.leadGuest"), booking.leadGuest],
    [t("trip.dates"), `${fmt(booking.checkIn)} → ${fmt(booking.checkOut)}`],
    [t("trip.guests"), t("search.partySummary", { adults: booking.travellers.adults + booking.travellers.children, rooms: booking.travellers.rooms })],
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
            {booking.roomName && <Typography variant="body2" dir="ltr" sx={{ textAlign: "start" }}>{booking.roomName}</Typography>}
          </Box>
          <Chip label={t(`trip.${statusKey(booking.status)}`)} color={booking.status === "confirmed" ? "success" : "default"} />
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
          <Box component="a" href={supportWhatsApp(`Booking ${booking.voucherCode}`)} target="_blank" rel="noopener" sx={{ color: "primary.main", fontWeight: 600 }}>{t("hotel.whatsapp")}</Box>
        </FinnSays>
      </Box>
    </Stack>
  );
};
