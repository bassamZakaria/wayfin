import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { skipToken } from "@reduxjs/toolkit/query";
import { useBookMutation, useHotelContentQuery, useMemberSessionQuery, usePlan, usePrebookMutation, useStayRatesQuery, useTravelPackageQuery } from "@wayfin/api/native";
import { fitsPackage, nightsBetween, priceOf } from "@wayfin/core";
import { ApiError, Plan, SupplierErrorCode } from "@wayfin/types";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { PriceTotal, RefundTag } from "@/components/Price";
import { ErrorRetry, Loading, Notice } from "@/components/States";
import { useAccount } from "@/features/account/useAccount";
import { useFormatDate, useMoney, usePrefs, useT } from "@/prefs";
import { colors, radius, s, space } from "@/theme";
import { useStaySearch } from "../search/useStaySearch";

const NOT_FOUND = 404;
const MIN_GUEST_NAME = 2;

type Quote = { total: number; prebookId: string };
type BookingTarget = { prebookId: string } | { packageId: string };
type Props = { hotelId: string; offerId?: string; packageId?: string };

const isNotFound = (e: unknown) => !!e && typeof e === "object" && "status" in e && e.status === NOT_FOUND;

export const CheckoutScreen = ({ hotelId, offerId, packageId }: Props) => {
  const t = useT();
  const money = useMoney();
  const fmt = useFormatDate();
  const { locale } = usePrefs();
  const { profile, signedIn, ready } = useAccount();
  const plan = usePlan();
  const { isLoading: planLoading } = useMemberSessionQuery();
  const { data: hotel, isError: hotelFailed, refetch: refetchHotel } = useHotelContentQuery({ id: hotelId, locale });
  const search = useStaySearch(hotel?.destinationId);
  const { data: offer, isLoading, isError, error, refetch } = useStayRatesQuery(search && offerId ? { hotelId, search } : skipToken);
  const { data: pkg, error: pkgError, refetch: refetchPkg } = useTravelPackageQuery(packageId ? { id: packageId, locale } : skipToken);
  const [prebook, prebookState] = usePrebookMutation();
  const [createBooking, bookingState] = useBookMutation();
  const [guest, setGuest] = useState("");
  const [touched, setTouched] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [expired, setExpired] = useState(false);
  const fullName = profile?.fullName;
  useEffect(() => { if (fullName) setGuest((g) => g || fullName); }, [fullName]);

  const shell = (content: ReactNode) => (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView style={s.screen} behavior={Platform.select({ ios: "padding", android: "height" })}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <BackButton />
          <Text style={s.h1} accessibilityRole="header">{t("checkout.title")}</Text>
          {content}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );

  if (hotelFailed) return shell(<ErrorRetry onRetry={refetchHotel} />);
  if (!ready || planLoading || !hotel) return shell(<Loading />);
  if (!signedIn || plan === Plan.enum.free) {
    return shell(<><Notice text={t("checkout.membersOnly")} /><Button label={t("nav.membership")} onPress={() => router.push("/membership")} /></>);
  }
  if (isNotFound(error)) return shell(<Notice text={t("checkout.notFound")} tone={colors.dangerSoft} />);
  if (isError) return shell(<ErrorRetry onRetry={refetch} />);
  if (!search || (!offerId && !packageId)) return shell(<Notice text={t("results.invalid")} tone={colors.dangerSoft} />);
  if (isNotFound(pkgError) || (pkg && !fitsPackage(pkg, hotelId, search))) return shell(<Notice text={t("checkout.notFound")} tone={colors.dangerSoft} />);
  if (pkgError) return shell(<ErrorRetry onRetry={refetchPkg} />);
  if (isLoading || (packageId && !pkg)) return shell(<Loading />);
  const rate = offer?.rates.find((r) => r.offerId === offerId);
  if (offerId && !rate) return shell(<Notice text={t("checkout.notFound")} tone={colors.dangerSoft} />);

  const listed = pkg ? pkg.priceTotal : rate ? priceOf(rate) : 0;
  const total = quote?.total ?? listed;
  const guestValid = guest.trim().length >= MIN_GUEST_NAME;
  const busy = prebookState.isLoading || bookingState.isLoading;
  const day = (iso: string) => fmt(iso, { weekday: "short", day: "numeric", month: "long" });

  const book = async (target: BookingTarget) => {
    const res = await createBooking({ ...target, hotelId, search, leadGuest: guest.trim() });
    if ("data" in res && res.data) router.replace({ pathname: "/booking/[id]", params: { id: res.data.id } });
  };

  const confirm = async () => {
    setTouched(true);
    if (!guestValid || busy) return;
    if (pkg) return book({ packageId: pkg.id });
    if (quote) return book({ prebookId: quote.prebookId });
    const res = await prebook(offerId ?? "");
    if ("error" in res) {
      const body = res.error && "data" in res.error ? ApiError.safeParse(res.error.data) : null;
      if (body?.success && body.data.code === SupplierErrorCode.OfferExpired) setExpired(true);
      return;
    }
    if (res.data.priceChanged) return setQuote({ total: res.data.total, prebookId: res.data.prebookId });
    return book({ prebookId: res.data.prebookId });
  };

  return shell(
    <>
      <View style={[s.card, styles.stay]}>
        <Image source={hotel.images[0]} style={styles.thumb} contentFit="cover" />
        <View style={styles.flex}>
          <Text style={s.strong}>{hotel.name}</Text>
          <Text style={s.body}>{pkg?.title ?? rate?.roomName ?? ""}</Text>
          <Text style={s.muted}>{t("search.range", { start: day(search.checkIn), end: day(search.checkOut), nights: nightsBetween(search.checkIn, search.checkOut) })}</Text>
          <Text style={s.muted}>{t("search.partySummary", search.travellers)}</Text>
          {rate && <RefundTag refundable={rate.refundable} />}
        </View>
      </View>
      <Field
        label={t("checkout.guest")} value={guest} onChangeText={setGuest} onBlur={() => setTouched(true)}
        hint={t("checkout.guestHint")} error={touched && !guestValid ? t("checkout.guestRequired") : undefined}
        autoComplete="name" textContentType="name" autoCapitalize="words"
      />
      <View style={[s.card, styles.total]}>
        <View style={s.between}><Text style={s.body}>{t("price.totalForStay")}</Text><PriceTotal publicTotal={pkg?.publicTotal ?? rate?.publicTotal} total={total} /></View>
        <Text style={s.muted}>{t("price.total")}</Text>
      </View>
      {prebookState.isLoading && <Notice text={t("checkout.checking")} />}
      {quote && <Notice text={t("checkout.priceChanged", { amount: money(quote.total) })} tone={colors.accentSoft} />}
      {expired && <Notice text={t("checkout.notFound")} tone={colors.dangerSoft} />}
      {(bookingState.isError || (prebookState.isError && !expired)) && <Notice text={t("checkout.error")} tone={colors.dangerSoft} />}
      <Button label={quote ? t("checkout.confirmNew", { amount: money(quote.total) }) : t("checkout.confirm")} onPress={() => void confirm()} busy={busy} disabled={expired} />
    </>,
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.lg, paddingBottom: space.xxl },
  stay: { flexDirection: "row", gap: space.md, padding: space.md },
  thumb: { width: 88, height: 88, borderRadius: radius.md, backgroundColor: colors.line },
  flex: { flex: 1, gap: space.xs },
  total: { padding: space.lg, gap: space.sm },
});
