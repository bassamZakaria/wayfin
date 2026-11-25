"use client";

import { Alert, Box, Button, Grid, Paper, Rating, Stack, Typography } from "@mui/material";
import { Bathtub, Coffee, FitnessCenter, FreeBreakfast, Lock, LocalParking, Pool, Shower, Spa, Tv, Wifi, Kitchen, PlaceOutlined } from "@mui/icons-material";
import type { SvgIconComponent } from "@mui/icons-material";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { formatIsoDate, priceOf } from "@wayfin/core";
import { useAppSelector, useDestinationViewsQuery, useMemberSessionQuery, useStayRatesQuery } from "@wayfin/api";
import { Plan, StaySearch, type Amenity, type HotelContent, type RateOffer } from "@wayfin/types";
import { asLocale } from "@/i18n/routing";
import { supportWhatsApp } from "@/lib/backend";
import { fromSearchParams, toBookUrl, toHotelUrl } from "@/lib/searchParams";
import { useRouter } from "@/i18n/navigation";
import { FinnSays } from "../Finn";
import { ButtonLink } from "../links";
import { Loading } from "../Loading";
import { Money, useMoney } from "../Money";
import { Paywall } from "../Paywall";
import { useAuth } from "../Providers";
import { RefundChip } from "../results/StayCard";
import { SearchWizard, WizardStep } from "../search/SearchWizard";
import { TicketStub } from "../TicketStub";

const AMENITY_ICONS: Record<Amenity, SvgIconComponent> = {
  spa: Spa, internet: Wifi, shower: Shower, bath: Bathtub, "tea-coffee": Coffee, safe: Lock, tv: Tv, minibar: Kitchen,
  pool: Pool, gym: FitnessCenter, breakfast: FreeBreakfast, parking: LocalParking,
};
const AMENITIES_PREVIEW = 8;

export const HotelDetail = ({ hotel }: { hotel: HotelContent }) => {
  const t = useTranslations();
  const money = useMoney();
  const locale = asLocale(useLocale());
  const params = useSearchParams();
  const { user, ready: authReady } = useAuth();
  const { isLoading: planLoading } = useMemberSessionQuery();
  const ready = authReady && !planLoading;
  const router = useRouter();
  const { data: destinations } = useDestinationViewsQuery(locale);
  const city = destinations?.find((d) => d.id === hotel.destinationId)?.city ?? hotel.destinationId;
  const plan = useAppSelector((s) => s.session.plan);
  const member = plan !== Plan.enum.free;
  const parsed = fromSearchParams(params, hotel.destinationId);
  const q = parsed ? StaySearch.safeParse({ ...parsed, locale }) : null;
  const search = q?.success ? q.data : null;
  const { data: offer, isLoading, isError, error, refetch } = useStayRatesQuery(search ? { hotelId: hotel.id, search } : skipToken);
  const [chosen, setChosen] = useState<string | null>(null);
  const [paywall, setPaywall] = useState(false);
  const [wizard, setWizard] = useState(false);
  const [allAmenities, setAllAmenities] = useState(false);
  const rate: RateOffer | undefined = offer?.rates.find((r) => r.offerId === chosen) ?? offer?.best;
  const fmt = (supplierTime: string) => formatIsoDate(supplierTime, locale, { day: "numeric", month: "short" });
  const noRooms = isError && !!error && "status" in error && error.status === 404;
  const bookHref = rate && search ? toBookUrl(hotel.id, search, { offer: rate.offerId }) : "";

  const cta = !ready ? (
    <Button variant="contained" size="large" disabled>{t("hotel.bookNow")}</Button>
  ) : !search ? (
    <Button variant="contained" size="large" onClick={() => setWizard(true)}>{t("hotel.pickDates")}</Button>
  ) : !user || user.isAnonymous ? (
    <ButtonLink href={`/welcome?next=${encodeURIComponent(`/hotels/${hotel.id}?${params.toString()}`)}`} variant="contained" size="large">{t("hotel.signIn")}</ButtonLink>
  ) : !member ? (
    <Button variant="contained" size="large" onClick={() => setPaywall(true)} disabled={!rate}>{t("hotel.bookNow")}</Button>
  ) : (
    <ButtonLink href={bookHref} variant="contained" size="large" disabled={!rate}>{t("hotel.bookNow")}</ButtonLink>
  );

  return (
    <Box sx={{ pb: 12 }}>
      <Box component="ul" tabIndex={0} aria-label={hotel.name} sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridAutoFlow: "column", gridAutoColumns: { xs: "100%", md: "60%" }, gap: 1, overflowX: "auto", scrollSnapType: "x mandatory", borderRadius: 5.5 }}>
        {hotel.images.map((src, i) => (
          <Box component="li" key={src} sx={{ position: "relative", height: { xs: 240, md: 380 }, scrollSnapAlign: "start" }}>
            <Image src={src} alt={t("hotel.gallery", { index: i + 1, count: hotel.images.length })} fill sizes="(min-width: 900px) 60vw, 100vw" style={{ objectFit: "cover" }} priority={i === 0} />
          </Box>
        ))}
      </Box>

      <Box sx={{ mt: 2 }}>
        <Stack direction="row" sx={{ alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
          <Typography variant="h1" sx={{ fontSize: { xs: 24, md: 32 } }}>{hotel.name}</Typography>
          <Rating value={hotel.stars} readOnly size="small" aria-label={t("hotel.stars", { count: hotel.stars })} />
        </Stack>
        <Typography color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}><PlaceOutlined fontSize="small" /><bdi>{hotel.address}</bdi></Typography>
      </Box>
      <Grid container spacing={4} sx={{ mt: 0 }}>
        <Grid size={{ xs: 12, md: 7 }} sx={{ order: { xs: 2, md: 1 } }}>
          <Typography variant="h2" sx={{ mt: { xs: 0, md: 1 }, mb: 1.5 }}>{t("hotel.amenities")}</Typography>

          <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1 }}>
            {(allAmenities ? hotel.amenities : hotel.amenities.slice(0, AMENITIES_PREVIEW)).map((a) => {
              const Icon = AMENITY_ICONS[a];
              return (
                <Box component="li" key={a} sx={{ bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: 3.5, py: 1.25, textAlign: "center", fontSize: 12, color: "text.secondary" }}>
                  <Icon sx={{ display: "block", mx: "auto", color: "primary.main", mb: 0.5 }} aria-hidden />{t(`amenity.${a}`)}
                </Box>
              );
            })}
          </Box>
          {hotel.amenities.length > AMENITIES_PREVIEW && <Button onClick={() => setAllAmenities(!allAmenities)} sx={{ mt: 1 }}>{allAmenities ? t("hotel.showLess") : t("hotel.viewAll")}</Button>}

          <Typography variant="h2" sx={{ mt: 4, mb: 1 }}>{t("hotel.about")}</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: "70ch" }}>{hotel.about}</Typography>
          <Box sx={{ mt: 3 }}>
            <FinnSays>
              {t("hotel.help")}{" "}
              <Box component="a" href={supportWhatsApp(`${hotel.name}`)} target="_blank" rel="noopener" sx={{ color: "primary.main", fontWeight: 600 }}>{t("hotel.whatsapp")}</Box>
            </FinnSays>
          </Box>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }} sx={{ order: { xs: 1, md: 2 } }}>
          {!search ? (
            <Alert severity="info" action={<Button color="inherit" onClick={() => setWizard(true)}>{t("results.changeSearch")}</Button>}>{t("hotel.pickDates")}</Alert>
          ) : noRooms ? (
            <Alert severity="info" action={<Button color="inherit" onClick={() => setWizard(true)}>{t("results.changeSearch")}</Button>}>{t("hotel.noRooms")}</Alert>
          ) : isError ? (
            <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>{t("results.retry")}</Button>}>{t("common.error")}</Alert>
          ) : isLoading || !offer ? (
            <Loading label={t("hotel.loadingRates")} height={160} />
          ) : (
            <Stack spacing={1.5}>
              {rate && (
                <Paper variant="outlined" sx={{ display: "flex", overflow: "hidden", borderRadius: 5.5 }}>
                  <Stack sx={{ flex: 1, p: 2, gap: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">{t("price.memberPrice")} · {t("price.nights", { nights: offer.nights })}</Typography>
                    {rate.memberTotal !== undefined ? (
                      <Typography sx={{ fontSize: 22, fontWeight: 700, color: "success.dark" }}>{t("price.youSave", { amount: money(rate.publicTotal - rate.memberTotal) })}</Typography>
                    ) : (
                      <Typography sx={{ fontWeight: 600, color: "secondary.main" }}>{t("price.reveal")}</Typography>
                    )}
                    <RefundChip refundable={rate.refundable} />
                    {rate.refundable && rate.cancelUntil && <Typography variant="caption" color="text.secondary">{t("price.refundableUntil", { date: fmt(rate.cancelUntil) })}</Typography>}
                  </Stack>
                  <TicketStub publicTotal={rate.publicTotal} memberTotal={rate.memberTotal} />
                </Paper>
              )}
              <Typography variant="h3" component="h2" sx={{ pt: 1 }}>{t("hotel.rooms")}</Typography>
              {offer.rates.map((r) => (
                <Paper key={r.offerId} component="button" type="button" variant="outlined" onClick={() => setChosen(r.offerId)} aria-pressed={rate?.offerId === r.offerId}
                  sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, p: 1.5, textAlign: "start", font: "inherit", cursor: "pointer", borderWidth: 2, borderColor: rate?.offerId === r.offerId ? "primary.main" : "divider", borderRadius: 3.5, bgcolor: "background.paper" }}>
                  <Stack sx={{ gap: 0.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}><bdi>{r.roomName}</bdi></Typography>
                    <RefundChip refundable={r.refundable} />
                  </Stack>
                  <Typography sx={{ fontWeight: 700, whiteSpace: "nowrap" }}><Money cents={priceOf(r)} /></Typography>
                </Paper>
              ))}
            </Stack>
          )}
        </Grid>
      </Grid>

      <Paper elevation={8} square sx={{ position: "fixed", insetInline: 0, bottom: { xs: 84, md: 0 }, zIndex: 9, px: 2, py: 1.5, borderTop: 1, borderColor: "divider" }} className="no-print">
        <Stack direction="row" sx={{ maxWidth: 1200, mx: "auto", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography variant="caption" color="text.secondary">{t("price.totalForStay")}</Typography>
            {rate ? (
              <Stack direction="row" sx={{ gap: 1, alignItems: "baseline" }}>
                {rate.memberTotal !== undefined && <Typography component="s" color="text.secondary" variant="body2"><Money cents={rate.publicTotal} /></Typography>}
                <Typography sx={{ fontWeight: 700, fontSize: 20 }}><Money cents={priceOf(rate)} /></Typography>
              </Stack>
            ) : <Typography color="text.secondary">—</Typography>}
          </Box>
          {cta}
        </Stack>
      </Paper>

      <Paywall open={paywall} onClose={() => setPaywall(false)} />
      <SearchWizard open={wizard} onClose={() => setWizard(false)} initialStep={WizardStep.When} destination={{ id: hotel.destinationId, label: city }} onSearch={(q) => router.replace(toHotelUrl(hotel.id, q))} />
    </Box>
  );
};

