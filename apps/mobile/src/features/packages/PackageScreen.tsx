import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { searchActions, useTravelPackageQuery } from "@wayfin/api/native";
import { addDays } from "@wayfin/core";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/Button";
import { TicketStub } from "@/components/Price";
import { ErrorRetry, Loading } from "@/components/States";
import { useFormatDate, usePrefs, useT } from "@/prefs";
import { useMobileDispatch } from "@/store";
import { MIN_TOUCH, colors, radius, s, space } from "@/theme";
import { localToday } from "../search/useStaySearch";

const ADULTS = 2;
const DAY_MS = 86_400_000;
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY_MS);

export const PackageScreen = ({ id }: { id: string }) => {
  const t = useT();
  const fmt = useFormatDate();
  const { locale } = usePrefs();
  const dispatch = useMobileDispatch();
  const { data: p, isError, refetch } = useTravelPackageQuery({ id, locale });
  const [offset, setOffset] = useState(0);

  if (isError) return <SafeAreaView style={[s.screen, s.pad]}><BackButton /><ErrorRetry onRetry={refetch} /></SafeAreaView>;
  if (!p) return <SafeAreaView style={s.screen}><Loading /></SafeAreaView>;

  const today = localToday();
  const first = p.validFrom > today ? p.validFrom : today;
  const span = Math.max(0, daysBetween(first, p.validTo));
  const shown = Math.min(offset, span);
  const checkIn = addDays(first, shown);
  const valid = first <= p.validTo;
  const book = () => {
    dispatch(searchActions.setWhere({ id: p.destinationId, label: p.title }));
    dispatch(searchActions.setDates({ checkIn, checkOut: addDays(checkIn, p.nights) }));
    dispatch(searchActions.setTravellers({ adults: ADULTS, children: 0, rooms: 1 }));
    router.push({ pathname: "/checkout", params: { hotelId: p.hotelId, packageId: p.id } });
  };

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton />
        <Image source={p.imageUrl} style={styles.image} contentFit="cover" />
        <Text style={s.h1} accessibilityRole="header">{p.title}</Text>
        <Text style={s.body}>{p.summary}</Text>
        <View style={[s.card, styles.row]}>
          <View style={styles.info}>
            <Text style={s.strong}>{t("packages.includes")}</Text>
            {p.extras.map((e) => <Text key={e} style={s.body}>• {t(`packages.extra.${e}`)}</Text>)}
            <Text style={s.muted}>{t("packages.valid", { from: fmt(p.validFrom, { day: "numeric", month: "short" }), to: fmt(p.validTo, { day: "numeric", month: "short" }) })}</Text>
          </View>
          <TicketStub publicTotal={p.publicTotal} memberTotal={p.priceTotal} />
        </View>
        {valid && (
          <View style={s.between}>
            <Pressable accessibilityRole="button" accessibilityLabel={t("packages.earlier")} accessibilityState={{ disabled: shown === 0 }} disabled={shown === 0} onPress={() => setOffset(shown - 1)} style={[styles.nudge, shown === 0 && styles.off]}>
              <Text style={styles.glyph}>−</Text>
            </Pressable>
            <Text style={s.strong} accessibilityLiveRegion="polite">{t("packages.checkIn", { date: fmt(checkIn, { weekday: "short", day: "numeric", month: "short" }) })}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={t("packages.later")} accessibilityState={{ disabled: shown === span }} disabled={shown === span} onPress={() => setOffset(shown + 1)} style={[styles.nudge, shown === span && styles.off]}>
              <Text style={styles.glyph}>+</Text>
            </Pressable>
          </View>
        )}
        <Button label={t("packages.book")} onPress={book} disabled={!valid} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.lg },
  image: { width: "100%", aspectRatio: 16 / 9, borderRadius: space.lg },
  row: { flexDirection: "row" },
  info: { flex: 1, padding: space.lg, gap: space.xs },
  nudge: { width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  off: { opacity: 0.3 },
  glyph: { fontSize: 20, color: colors.ink },
});
