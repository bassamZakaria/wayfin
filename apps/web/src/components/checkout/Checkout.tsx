"use client";

import { Alert, Box, Button, Divider, Paper, Stack, TextField, Typography } from "@mui/material";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { fitsPackage, formatIsoDate, nightsBetween, priceOf } from "@wayfin/core";
import { useCreateBookingMutation, usePlan, useMemberSessionQuery, usePrebookMutation, useStayRatesQuery, useTravelPackageQuery } from "@wayfin/api";
import { ApiError, CurrencyCode, Plan, StaySearch, SupplierErrorCode, type HotelContent } from "@wayfin/types";
import { useRouter } from "@/i18n/navigation";
import { asLocale } from "@/i18n/routing";
import { fromSearchParams } from "@/lib/searchParams";
import { ButtonLink } from "../links";
import { Loading } from "../Loading";
import { useMoney } from "../Money";
import { useAuth } from "../Providers";
import { RefundChip } from "../results/StayCard";

type Quote = { total: number; changed: boolean };

export const Checkout = ({ hotel }: { hotel: HotelContent }) => {
  const t = useTranslations();
  const money = useMoney();
  const locale = asLocale(useLocale());
  const router = useRouter();
  const params = useSearchParams();
  const { user, ready } = useAuth();
  const plan = usePlan();
  const offerId = params.get("offer");
  const packageId = params.get("package");
  const parsed = fromSearchParams(params, hotel.destinationId);
  const q = parsed ? StaySearch.safeParse({ ...parsed, locale }) : null;
  const search = q?.success ? q.data : null;
  const { isLoading: planLoading } = useMemberSessionQuery();
  const { data: offer, isLoading, isError, error, refetch } = useStayRatesQuery(search && offerId ? { hotelId: hotel.id, search } : skipToken);
  const { data: pkg, error: pkgError, refetch: refetchPkg } = useTravelPackageQuery(packageId ? { id: packageId, locale } : skipToken);
  const [prebook, prebookState] = usePrebookMutation();
  const [createBooking, bookingState] = useCreateBookingMutation();
  const [guest, setGuest] = useState("");
  const displayName = user?.displayName;
  useEffect(() => { if (displayName) setGuest((g) => g || displayName); }, [displayName]);
  const [touched, setTouched] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [expired, setExpired] = useState(false);
  const rate = offer?.rates.find((r) => r.offerId === offerId);
  const fmt = (iso: string) => formatIsoDate(iso, locale, { weekday: "short", day: "numeric", month: "long" });

  if (!ready || planLoading) return <Loading label={t("common.loading")} height={320} />;
  if (!user || user.isAnonymous || plan === Plan.enum.free) {
    return (
      <Stack spacing={2}>
        <Typography variant="h1" sx={{ fontSize: 28 }}>{t("checkout.title")}</Typography>
        <Alert severity="info" action={<ButtonLink href="/membership" color="inherit">{t("nav.membership")}</ButtonLink>}>{t("checkout.membersOnly")}</Alert>
      </Stack>
    );
  }
  if (isError && error && "status" in error && error.status === 404) return <Alert severity="warning">{t("checkout.notFound")}</Alert>;
  if (isError) return <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>{t("common.retry")}</Button>}>{t("common.error")}</Alert>;
  if (!search || (!offerId && !packageId)) return <Alert severity="warning">{t("results.invalid")}</Alert>;
  if ((pkgError && "status" in pkgError && pkgError.status === 404) || (pkg && !fitsPackage(pkg, hotel.id, search))) return <Alert severity="warning">{t("checkout.notFound")}</Alert>;
  if (pkgError) return <Alert severity="error" action={<Button color="inherit" onClick={() => refetchPkg()}>{t("common.retry")}</Button>}>{t("common.error")}</Alert>;
  if (isLoading || (packageId && !pkg)) return <Loading label={t("common.loading")} height={320} />;
  if (offerId && !rate) return <Alert severity="warning">{t("checkout.notFound")}</Alert>;

  const listed = pkg ? pkg.priceTotal : rate ? priceOf(rate) : 0;
  const total = quote?.total ?? listed;
  const roomName = pkg?.title ?? rate?.roomName ?? "";
  const guestError = touched && guest.trim().length < 2;

  const book = async (amount: number) => {
    if (!user) return;
    const res = await createBooking({
      uid: user.uid, hotelId: hotel.id, roomId: offerId ?? packageId ?? "", checkIn: search.checkIn, checkOut: search.checkOut, travellers: search.travellers,
      total: amount, currency: CurrencyCode.enum.USD, leadGuest: guest.trim(), offerId: offerId ?? undefined, hotelName: hotel.name, roomName,
    });
    if ("data" in res && res.data) router.push(`/trips/${res.data.id}`);
  };

  const confirm = async () => {
    setTouched(true);
    if (guest.trim().length < 2) return;
    if (quote?.changed || pkg) return book(total);
    const res = await prebook(offerId ?? "");
    if ("error" in res) {
      const body = res.error && "data" in res.error ? ApiError.safeParse(res.error.data) : null;
      if (body?.success && body.data.code === SupplierErrorCode.OfferExpired) setExpired(true);
      return;
    }
    if (res.data.priceChanged) return setQuote({ total: res.data.total, changed: true });
    return book(res.data.total);
  };

  return (
    <Stack spacing={3} sx={{ maxWidth: 720 }}>
      <Typography variant="h1" sx={{ fontSize: 28 }}>{t("checkout.title")}</Typography>
      <Paper variant="outlined" sx={{ p: 2, display: "flex", gap: 2 }}>
        <Box sx={{ position: "relative", width: 96, height: 96, flex: "none", borderRadius: 3.5, overflow: "hidden" }}>
          <Image src={hotel.images[0] ?? ""} alt="" fill sizes="96px" style={{ objectFit: "cover" }} />
        </Box>
        <Stack sx={{ gap: 0.5, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 600 }}>{hotel.name}</Typography>
          <Typography variant="body2"><bdi>{roomName}</bdi></Typography>
          <Typography variant="body2" color="text.secondary">{t("search.range", { start: fmt(search.checkIn), end: fmt(search.checkOut), nights: nightsBetween(search.checkIn, search.checkOut) })}</Typography>
          <Typography variant="body2" color="text.secondary">{t("search.partySummary", search.travellers)}</Typography>
          {rate && <RefundChip refundable={rate.refundable} />}
        </Stack>
      </Paper>

      <TextField
        label={t("checkout.guest")}
        value={guest}
        onChange={(e) => setGuest(e.target.value)}
        onBlur={() => setTouched(true)}
        required
        error={guestError}
        helperText={guestError ? t("checkout.guestRequired") : t("checkout.guestHint")}
        autoComplete="name"
      />

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between" }}>
          <Typography>{t("price.totalForStay")}</Typography>
          <Stack direction="row" sx={{ gap: 1, alignItems: "baseline" }}>
            {rate && rate.publicTotal > total && <Typography component="s" color="text.secondary" variant="body2"><bdi>{money(rate.publicTotal)}</bdi></Typography>}
            {pkg && pkg.publicTotal > total && <Typography component="s" color="text.secondary" variant="body2"><bdi>{money(pkg.publicTotal)}</bdi></Typography>}
            <Typography sx={{ fontWeight: 700, fontSize: 20 }}><bdi>{money(total)}</bdi></Typography>
          </Stack>
        </Stack>
        <Divider sx={{ my: 1.5 }} />
        <Typography variant="caption" color="text.secondary">{t("price.total")}</Typography>
      </Paper>

      <Box aria-live="polite">
        {prebookState.isLoading && <Alert severity="info">{t("checkout.checking")}</Alert>}
        {quote?.changed && <Alert severity="warning">{t("checkout.priceChanged", { amount: money(quote.total) })}</Alert>}
        {expired && <Alert severity="warning">{t("checkout.notFound")}</Alert>}
        {(bookingState.isError || (prebookState.isError && !expired)) && <Alert severity="error">{t("checkout.error")}</Alert>}
      </Box>

      <Button variant="contained" size="large" onClick={confirm} disabled={prebookState.isLoading || bookingState.isLoading || expired}>
        {quote?.changed ? t("checkout.confirmNew", { amount: money(quote.total) }) : t("checkout.confirm")}
      </Button>
    </Stack>
  );
};
