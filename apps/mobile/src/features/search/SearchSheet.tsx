import { router } from "expo-router";
import { memo, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { searchActions, useBackendPlacesQuery } from "@wayfin/api/native";
import { nightsBetween } from "@wayfin/core";
import type { Place } from "@wayfin/types";
import { Button, ButtonVariant } from "@/components/Button";
import { FinnSays } from "@/components/Finn";
import { useAccount } from "@/features/account/useAccount";
import { useFormatDate, usePrefs, useT } from "@/prefs";
import { useMobileDispatch, useMobileSelector } from "@/store";
import { MIN_TOUCH, colors, radius, s, space } from "@/theme";
import { Calendar } from "./Calendar";
import { Stepper } from "./Stepper";
import { SearchExit, SearchStep, localToday } from "./useStaySearch";

const MAX_ADULTS = 9;
const MAX_CHILDREN = 6;
const MAX_ROOMS = 5;
const GUEST_MAX_ROOMS = 1;
const MIN_QUERY = 2;
const REGIONAL_INDICATOR_A = 0x1f1e6;
const ASCII_A = 65;

const flagOf = (code: string) => String.fromCodePoint(...[...code.toUpperCase()].map((c) => REGIONAL_INDICATOR_A + c.charCodeAt(0) - ASCII_A));

const PlaceRow = memo(({ place, onPick }: { place: Place; onPick: (p: Place) => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={`${place.label}, ${place.sublabel}`} onPress={() => onPick(place)} style={styles.place}>
    <Text style={s.body} importantForAccessibility="no">{flagOf(place.countryCode)}</Text>
    <View style={styles.flex}><Text style={s.strong}>{place.label}</Text><Text style={s.muted}>{place.sublabel}</Text></View>
  </Pressable>
));

const Summary = ({ label, value, onPress }: { label: string; value: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} onPress={onPress} style={styles.summary}>
    <Text style={s.muted}>{label}</Text><Text style={s.strong}>{value}</Text>
  </Pressable>
);

export const SearchSheet = ({ initialStep, exit }: { initialStep: SearchStep; exit: SearchExit }) => {
  const t = useT();
  const fmt = useFormatDate();
  const { locale } = usePrefs();
  const dispatch = useMobileDispatch();
  const search = useMobileSelector((st) => st.search);
  const { signedIn } = useAccount();
  const [step, setStep] = useState(initialStep);
  const [text, setText] = useState("");
  const typed = text.trim().length >= MIN_QUERY;
  const { currentData: places = [], isFetching } = useBackendPlacesQuery({ q: text, locale }, { skip: !typed });
  const maxRooms = signedIn ? MAX_ROOMS : GUEST_MAX_ROOMS;
  const range = search.checkIn && search.checkOut ? { checkIn: search.checkIn, checkOut: search.checkOut } : null;
  const day = (iso: string) => fmt(iso, { month: "short", day: "numeric" });
  const rangeText = range ? t("search.range", { start: day(range.checkIn), end: day(range.checkOut), nights: nightsBetween(range.checkIn, range.checkOut) }) : "";
  const bubble = [t("search.whereTitle"), t("search.whenTitle"), t("search.travellersTitle")][step] ?? "";
  const setTravellers = (patch: Partial<typeof search.travellers>) => dispatch(searchActions.setTravellers({ ...search.travellers, ...patch }));

  const pickPlace = (p: Place) => {
    dispatch(searchActions.setWhere({ id: p.destinationId, label: p.label }));
    setStep(SearchStep.When);
  };
  const runSearch = () => {
    if (!search.destinationId || !range) return;
    router.back();
    if (exit === SearchExit.Results) router.push("/results");
  };
  const canNext = step === SearchStep.Where ? !!search.destinationId : !!range;

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.select({ ios: "padding", android: "height" })}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FinnSays>{bubble}</FinnSays>
        {step === SearchStep.Where ? (
          <View style={styles.block}>
            <TextInput
              autoFocus accessibilityLabel={t("search.whereLabel")} placeholder={t("search.wherePlaceholder")} placeholderTextColor={colors.inkMuted}
              value={text} onChangeText={setText} style={s.input} autoCorrect={false} returnKeyType="search"
            />
            {isFetching && <ActivityIndicator color={colors.brand} accessibilityLabel={t("common.loading")} />}
            {typed && !isFetching && places.length === 0 && <Text style={s.muted}>{t("search.noPlaces")}</Text>}
            {places.map((p) => <PlaceRow key={p.id} place={p} onPick={pickPlace} />)}
          </View>
        ) : (
          <Summary label={t("search.where")} value={search.destinationLabel ?? "—"} onPress={() => setStep(SearchStep.Where)} />
        )}
        {step === SearchStep.When && (
          <View style={styles.block}>
            <Calendar today={localToday()} checkIn={search.checkIn} checkOut={search.checkOut || undefined} onChange={({ checkIn, checkOut }) => dispatch(searchActions.setDates({ checkIn, checkOut: checkOut ?? "" }))} />
            {range && <Text style={[s.strong, styles.brand]} accessibilityLiveRegion="polite">{rangeText}</Text>}
          </View>
        )}
        {step === SearchStep.Travellers && (
          <View style={[styles.block, styles.panel]}>
            <Stepper label={t("search.adults")} hint={t("search.adultsHint")} value={search.travellers.adults} min={1} max={MAX_ADULTS} onChange={(adults) => setTravellers({ adults })} />
            <Stepper label={t("search.children")} hint={t("search.childrenHint")} value={search.travellers.children} min={0} max={MAX_CHILDREN} onChange={(children) => setTravellers({ children })} />
            <Stepper label={t("search.rooms")} value={Math.min(search.travellers.rooms, maxRooms)} min={1} max={maxRooms} onChange={(rooms) => setTravellers({ rooms })} />
            {!signedIn && <Text style={s.muted}>{t("search.moreRoomsNeedAccount")}</Text>}
          </View>
        )}
        {step > SearchStep.When && range && <Summary label={t("search.when")} value={rangeText} onPress={() => setStep(SearchStep.When)} />}
      </ScrollView>
      <View style={[s.between, styles.footer]}>
        <Button label={t("search.clear")} variant={ButtonVariant.Ghost} onPress={() => { dispatch(searchActions.clearSearch()); setText(""); setStep(SearchStep.Where); }} />
        {step === SearchStep.Travellers
          ? <Button label={t("search.search")} onPress={runSearch} disabled={!range || !search.destinationId} />
          : <Button label={t("search.next")} onPress={() => setStep(step + 1)} disabled={!canNext} />}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: space.lg, gap: space.lg, paddingBottom: space.xxl },
  block: { gap: space.sm },
  panel: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, paddingHorizontal: space.lg },
  place: { minHeight: MIN_TOUCH, flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: colors.line },
  flex: { flex: 1 },
  summary: { minHeight: MIN_TOUCH, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: space.md, gap: 2 },
  brand: { color: colors.brand },
  footer: { padding: space.lg, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.surface },
});
