import { Image } from "expo-image";
import { router } from "expo-router";
import { memo, useCallback } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type ListRenderItem } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { searchActions, useDestinationViewsQuery, usePromoQuery, useTravelPackagesQuery } from "@wayfin/api/native";
import type { DestinationView, TravelPackage } from "@wayfin/types";
import { Tag } from "@/components/Chip";
import { TicketStub } from "@/components/Price";
import { ErrorRetry } from "@/components/States";
import { useAccount } from "@/features/account/useAccount";
import { usePrefs, useT } from "@/prefs";
import { useMobileDispatch } from "@/store";
import { MIN_TOUCH, colors, radius, s, space } from "@/theme";
import { SearchExit, SearchStep } from "../search/useStaySearch";

const CARD_WIDTH = 0.78;
const DEALS_ON_HOME = 3;
const keyOf = (d: DestinationView) => d.id;

const DestinationCard = memo(({ d, width, cta, onOpen }: { d: DestinationView; width: number; cta: string; onOpen: (d: DestinationView) => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={`${cta} ${d.city}, ${d.country}`} onPress={() => onOpen(d)} style={[styles.destination, { width }]}>
    <Image source={d.imageUrl} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
    <View style={styles.scrim} />
    <View style={styles.destinationText}>
      <Text style={styles.country}>{d.country}</Text>
      <Text style={styles.city}>{d.city}</Text>
      <Text style={styles.blurb} numberOfLines={2}>{d.blurb}</Text>
      <Tag label={cta} background={colors.surface} color={colors.brand} />
    </View>
  </Pressable>
));

const PackageCard = memo(({ p }: { p: TravelPackage }) => {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={p.title} onPress={() => router.push({ pathname: "/package/[id]", params: { id: p.id } })} style={s.card}>
      <Image source={p.imageUrl} style={styles.packageImage} contentFit="cover" />
      <View style={styles.row}>
        <View style={styles.packageText}>
          <Tag label={t("packages.nights", { nights: p.nights })} background={colors.accentSoft} color={colors.accent} />
          <Text style={s.strong}>{p.title}</Text>
          <Text style={s.muted}>{p.summary}</Text>
          <Text style={s.muted}>{p.extras.map((e) => t(`packages.extra.${e}`)).join(" · ")}</Text>
        </View>
        <TicketStub publicTotal={p.publicTotal} memberTotal={p.priceTotal} />
      </View>
    </Pressable>
  );
});

export const HomeScreen = () => {
  const t = useT();
  const { width } = useWindowDimensions();
  const { locale } = usePrefs();
  const dispatch = useMobileDispatch();
  const { profile } = useAccount();
  const destinations = useDestinationViewsQuery(locale);
  const { data: packages = [], refetch: refetchPackages } = useTravelPackagesQuery(locale);
  const { data: promo, refetch: refetchPromo } = usePromoQuery(locale);
  const retry = () => { void destinations.refetch(); void refetchPackages(); void refetchPromo(); };
  const cardWidth = Math.round(width * CARD_WIDTH);
  const cta = t("home.explore");
  const openDestination = useCallback((d: DestinationView) => {
    dispatch(searchActions.setWhere({ id: d.id, label: d.city }));
    router.push({ pathname: "/search", params: { step: String(SearchStep.When), exit: SearchExit.Results } });
  }, [dispatch]);
  const renderDestination = useCallback<ListRenderItem<DestinationView>>(({ item }) => <DestinationCard d={item} width={cardWidth} cta={cta} onOpen={openDestination} />, [cardWidth, cta, openDestination]);

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[s.pad, styles.gap]}>
          <Text style={s.muted}>{profile ? t("home.hello", { name: profile.fullName }) : t("home.helloGuest")}</Text>
          <Text style={s.h1} accessibilityRole="header">{t("home.title")}</Text>
          <Pressable accessibilityRole="search" accessibilityLabel={t("home.searchPlaceholder")} onPress={() => router.push("/search")} style={styles.search}>
            <Text style={s.muted}>⌕  {t("home.searchPlaceholder")}</Text>
          </Pressable>
          {promo ? <View style={styles.promo}><Text style={[s.strong, styles.promoText]}>{promo.text}</Text></View> : null}
          <Text style={s.h2} accessibilityRole="header">{t("home.trending")}</Text>
        </View>
        {destinations.isError ? (
          <View style={s.pad}><ErrorRetry onRetry={retry} /></View>
        ) : (
          <FlatList
            horizontal data={destinations.data ?? []} keyExtractor={keyOf} renderItem={renderDestination} showsHorizontalScrollIndicator={false}
            snapToInterval={cardWidth + space.lg} decelerationRate="fast" contentContainerStyle={styles.carousel}
          />
        )}
        {packages.length > 0 && (
          <View style={[s.pad, styles.gap]}>
            <Text style={s.h2} accessibilityRole="header">{t("home.dealsTitle")}</Text>
            {packages.slice(0, DEALS_ON_HOME).map((p) => <PackageCard key={p.id} p={p} />)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: { paddingTop: space.md, paddingBottom: 120, gap: space.lg },
  gap: { gap: space.md },
  search: { minHeight: MIN_TOUCH + space.sm, justifyContent: "center", backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, paddingHorizontal: space.lg },
  promo: { backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: space.lg },
  promoText: { color: colors.brand },
  carousel: { paddingHorizontal: space.lg, gap: space.lg },
  destination: { aspectRatio: 3 / 4, borderRadius: radius.lg, overflow: "hidden", backgroundColor: colors.line },
  scrim: { position: "absolute", top: 0, bottom: 0, start: 0, end: 0, backgroundColor: colors.overlay, opacity: 0.35 },
  destinationText: { position: "absolute", start: space.lg, end: space.lg, bottom: space.lg, gap: space.xs },
  country: { color: colors.surface, fontSize: 13, textAlign: "left" },
  city: { color: colors.surface, fontSize: 26, fontWeight: "700", textAlign: "left" },
  blurb: { color: colors.surface, fontSize: 13, textAlign: "left" },
  packageImage: { width: "100%", aspectRatio: 2.4, backgroundColor: colors.line },
  row: { flexDirection: "row" },
  packageText: { flex: 1, padding: space.md, gap: space.xs },
});
