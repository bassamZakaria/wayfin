import { Image } from "expo-image";
import { router } from "expo-router";
import { memo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { skipToken } from "@reduxjs/toolkit/query";
import { searchActions, useDestinationViewsQuery, useHotelContentQuery, useMemberSessionQuery, usePlan, useStayRatesQuery } from "@wayfin/api/native";
import { priceOf } from "@wayfin/core";
import { Plan, type HotelContent, type RateOffer } from "@wayfin/types";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/Button";
import { FinnSays } from "@/components/Finn";
import { PriceTotal, RefundTag, TicketStub } from "@/components/Price";
import { ErrorRetry, Loading, Notice } from "@/components/States";
import { SupportLink } from "@/components/SupportLink";
import { useAccount } from "@/features/account/useAccount";
import { useFormatDate, useMoney, usePrefs, useT } from "@/prefs";
import { useMobileDispatch } from "@/store";
import { MIN_TOUCH, colors, radius, s, space } from "@/theme";
import { Stars } from "../results/StayCard";
import { SearchExit, SearchStep, useStaySearch } from "../search/useStaySearch";

const NOT_FOUND = 404;
const GALLERY_RATIO = 4 / 3;

const RateRow = memo(({ rate, selected, onSelect }: { rate: RateOffer; selected: boolean; onSelect: (id: string) => void }) => {
  const money = useMoney();
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={`${rate.roomName}, ${money(priceOf(rate))}`} accessibilityState={{ checked: selected }} onPress={() => onSelect(rate.offerId)} style={[styles.rate, selected && styles.rateOn]}>
      <View style={styles.flex}><Text style={s.strong}>{rate.roomName}</Text><RefundTag refundable={rate.refundable} /></View>
      <Text style={s.strong}>{money(priceOf(rate))}</Text>
    </Pressable>
  );
});

const Rooms = ({ hotel, member }: { hotel: HotelContent; member: boolean }) => {
  const t = useT();
  const money = useMoney();
  const fmt = useFormatDate();
  const dispatch = useMobileDispatch();
  const { locale } = usePrefs();
  const { data: destinations } = useDestinationViewsQuery(locale);
  const search = useStaySearch(hotel.destinationId);
  const plan = usePlan();
  const { isLoading: planLoading } = useMemberSessionQuery();
  const { signedIn, ready: authReady } = useAccount();
  const { currentData: offer, isLoading, isError, error, refetch } = useStayRatesQuery(search ? { hotelId: hotel.id, search } : skipToken);
  const [chosen, setChosen] = useState<string | null>(null);
  const rate = offer?.rates.find((r) => r.offerId === chosen) ?? offer?.best;
  const noRooms = isError && !!error && "status" in error && error.status === NOT_FOUND;
  const ready = authReady && !planLoading;

  const pickDates = () => {
    dispatch(searchActions.setWhere({ id: hotel.destinationId, label: destinations?.find((d) => d.id === hotel.destinationId)?.city ?? hotel.name }));
    router.push({ pathname: "/search", params: { step: String(SearchStep.When), exit: SearchExit.Back } });
  };
  const book = () => {
    if (!rate) return;
    if (!signedIn) return router.push("/welcome");
    if (plan === Plan.enum.free) return router.push({ pathname: "/paywall", params: { saving: String(rate.memberTotal === undefined ? 0 : rate.publicTotal - rate.memberTotal) } });
    router.push({ pathname: "/checkout", params: { hotelId: hotel.id, offerId: rate.offerId } });
  };
  const ctaLabel = !search ? t("hotel.pickDates") : !signedIn ? t("hotel.signIn") : t("hotel.bookNow");

  const body = !search ? (
    <Notice text={t("hotel.pickDates")} />
  ) : noRooms ? (
    <Notice text={t("hotel.noRooms")} />
  ) : isError ? (
    <ErrorRetry onRetry={refetch} />
  ) : isLoading || !offer ? (
    <Loading label={t("hotel.loadingRates")} />
  ) : (
    <View style={styles.gap}>
      {rate && (
        <View style={[s.card, styles.ticket]}>
          <View style={styles.ticketBody}>
            <Text style={s.muted}>{t("price.memberPrice")} · {t("price.nights", { nights: offer.nights })}</Text>
            {rate.memberTotal !== undefined
              ? <Text style={styles.save}>{t("price.youSave", { amount: money(rate.publicTotal - rate.memberTotal) })}</Text>
              : member ? null : <Text style={styles.reveal}>{t("price.reveal")}</Text>}
            <RefundTag refundable={rate.refundable} />
            {rate.refundable && rate.cancelUntil && <Text style={s.muted}>{t("price.refundableUntil", { date: fmt(rate.cancelUntil, { day: "numeric", month: "short" }) })}</Text>}
          </View>
          <TicketStub publicTotal={rate.publicTotal} memberTotal={rate.memberTotal} member={member} />
        </View>
      )}
      <Text style={s.h2} accessibilityRole="header">{t("hotel.rooms")}</Text>
      <View accessibilityRole="radiogroup" style={styles.gap}>
        {offer.rates.map((r) => <RateRow key={r.offerId} rate={r} selected={rate?.offerId === r.offerId} onSelect={setChosen} />)}
      </View>
    </View>
  );

  return (
    <>
      {body}
      <View style={[s.between, styles.footer]}>
        <View>
          <Text style={s.muted}>{t("price.totalForStay")}</Text>
          {rate ? <PriceTotal publicTotal={rate.publicTotal} total={priceOf(rate)} /> : <Text style={s.muted}>—</Text>}
        </View>
        <Button label={ctaLabel} onPress={search ? book : pickDates} disabled={!ready || (!!search && !rate)} />
      </View>
    </>
  );
};

export const HotelScreen = ({ id }: { id: string }) => {
  const t = useT();
  const { width } = useWindowDimensions();
  const { locale } = usePrefs();
  const plan = usePlan();
  const { data: hotel, isError, refetch } = useHotelContentQuery({ id, locale });

  if (isError) return <SafeAreaView style={[s.screen, s.pad, styles.gap]}><BackButton /><ErrorRetry onRetry={refetch} /></SafeAreaView>;
  if (!hotel) return <SafeAreaView style={s.screen}><Loading /></SafeAreaView>;

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} accessibilityLabel={hotel.name}>
          {hotel.images.map((src, i) => (
            <Image key={src} source={src} style={{ width, height: width / GALLERY_RATIO }} contentFit="cover" accessibilityLabel={t("hotel.gallery", { index: i + 1, count: hotel.images.length })} />
          ))}
        </ScrollView>
        <View style={[s.pad, styles.gap]}>
          <Text style={s.h1} accessibilityRole="header">{hotel.name}</Text>
          <Stars count={hotel.stars} />
          <Text style={s.muted}>📍 {hotel.address}</Text>
          <Rooms hotel={hotel} member={plan !== Plan.enum.free} />
          <Text style={s.h2} accessibilityRole="header">{t("hotel.amenities")}</Text>
          <View style={styles.amenities}>
            {hotel.amenities.map((a) => <Text key={a} style={styles.amenity}>{t(`amenity.${a}`)}</Text>)}
          </View>
          <Text style={s.h2} accessibilityRole="header">{t("hotel.about")}</Text>
          <Text style={[s.body, styles.about]}>{hotel.about}</Text>
          <FinnSays>
            <Text style={s.body}>{t("hotel.help")}</Text>
            <SupportLink message={hotel.name} />
          </FinnSays>
        </View>
      </ScrollView>
      <SafeAreaView edges={["top"]} style={styles.back}><BackButton /></SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  scroll: { paddingBottom: space.xxl },
  gap: { gap: space.md },
  flex: { flex: 1, gap: space.xs },
  back: { position: "absolute", start: space.lg },
  rate: { minHeight: MIN_TOUCH, flexDirection: "row", alignItems: "center", gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.surface },
  rateOn: { borderColor: colors.brand },
  ticket: { flexDirection: "row" },
  ticketBody: { flex: 1, padding: space.lg, gap: space.xs },
  save: { fontSize: 20, fontWeight: "700", color: colors.successInk },
  reveal: { fontWeight: "600", color: colors.accent },
  footer: { marginTop: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  amenities: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  amenity: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs, color: colors.inkMuted },
  about: { color: colors.inkMuted, lineHeight: 22 },
});
