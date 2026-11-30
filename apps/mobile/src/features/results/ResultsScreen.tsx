import { router } from "expo-router";
import { useCallback, useEffect, useMemo } from "react";
import { FlatList, Pressable, StyleSheet, Switch, Text, View, type ListRenderItem } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { skipToken } from "@reduxjs/toolkit/query";
import { searchActions, useDestinationViewsQuery, usePlan, useSearchStaysQuery } from "@wayfin/api/native";
import { applyStayFilters, nightsBetween } from "@wayfin/core";
import { Plan, type StayOffer } from "@wayfin/types";
import { BackButton } from "@/components/BackButton";
import { Button, ButtonVariant } from "@/components/Button";
import { ErrorRetry } from "@/components/States";
import { useFormatDate, usePrefs, useT } from "@/prefs";
import { useMobileDispatch, useMobileSelector } from "@/store";
import { MIN_TOUCH, colors, radius, s, space } from "@/theme";
import { SearchExit, useStaySearch } from "../search/useStaySearch";
import { StayCard, StayCardSkeleton } from "./StayCard";

const SKELETONS = [0, 1, 2];
const editSearch = () => router.push({ pathname: "/search", params: { exit: SearchExit.Back } });
const keyOf = (o: StayOffer) => o.hotel.id;

export const ResultsScreen = () => {
  const t = useT();
  const fmt = useFormatDate();
  const { locale } = usePrefs();
  const dispatch = useMobileDispatch();
  const q = useStaySearch();
  const filters = useMobileSelector((st) => st.search.filters);
  const label = useMobileSelector((st) => st.search.destinationLabel);
  const plan = usePlan();
  const member = plan !== Plan.enum.free;
  const { data: destinations } = useDestinationViewsQuery(locale);
  const { currentData, isError, isFetching, refetch } = useSearchStaysQuery(q ?? skipToken);
  const key = q ? JSON.stringify(q) : "";
  useEffect(() => { dispatch(searchActions.scopePrice(`${key}|${plan}`)); }, [dispatch, key, plan]);
  const shown = useMemo(() => (currentData ? applyStayFilters(currentData, filters) : []), [currentData, filters]);
  const open = useCallback((id: string) => router.push({ pathname: "/hotel/[id]", params: { id } }), []);
  const renderItem = useCallback<ListRenderItem<StayOffer>>(({ item }) => <StayCard offer={item} member={member} onOpen={open} />, [member, open]);

  if (!q) {
    return (
      <SafeAreaView style={[s.screen, s.pad, styles.gap]}>
        <BackButton />
        <Text style={s.h2}>{t("results.invalid")}</Text>
        <Button label={t("results.changeSearch")} onPress={editSearch} />
      </SafeAreaView>
    );
  }

  const day = (iso: string) => fmt(iso, { month: "short", day: "numeric" });
  const place = destinations?.find((d) => d.id === q.destinationId)?.city ?? label ?? q.destinationId;
  const summary = `${t("search.range", { start: day(q.checkIn), end: day(q.checkOut), nights: nightsBetween(q.checkIn, q.checkOut) })} · ${t("search.partySummary", q.travellers)}`;

  const header = (
    <View style={styles.gap}>
      <View style={styles.visa}>
        <View style={styles.flex}>
          <Text style={[s.strong, styles.brand]}>{t("results.visaTitle")}</Text>
          <Text style={s.muted}>{t("results.visaBody")}</Text>
        </View>
        <Switch accessibilityLabel={t("results.visaTitle")} accessibilityHint={t("results.visaBody")} value={!!filters.visaReady} onValueChange={(visaReady) => { dispatch(searchActions.setFilters({ visaReady })); }} trackColor={{ true: colors.brand, false: colors.line }} hitSlop={space.md} />
      </View>
      {isError ? (
        <ErrorRetry onRetry={refetch} disabled={isFetching} message={t("results.error")} />
      ) : !currentData ? (
        <View accessible accessibilityRole="progressbar" accessibilityLabel={t("results.loading")} style={styles.gap}>
          {SKELETONS.map((i) => <StayCardSkeleton key={i} />)}
        </View>
      ) : (
        <Text style={s.muted} accessibilityLiveRegion="polite">{t("results.count", { count: shown.length })}</Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <View style={[s.pad, s.row, styles.top]}>
        <BackButton />
        <Pressable accessibilityRole="button" accessibilityLabel={`${t("results.editSearch")}: ${place}, ${summary}`} onPress={editSearch} style={styles.summary}>
          <Text style={s.strong} numberOfLines={1}>{place}</Text>
          <Text style={s.muted} numberOfLines={1}>{summary}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t("results.filters")} accessibilityState={{ disabled: !currentData }} disabled={!currentData} onPress={() => router.push("/filters")} style={[styles.filters, !currentData && styles.off]}>
          <Text style={styles.filtersText}>⚙︎</Text>
        </Pressable>
      </View>
      <FlatList
        data={isError || !currentData ? [] : shown}
        keyExtractor={keyOf}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={currentData && !isError ? (
          <View style={styles.gap}>
            <Text style={s.body}>{t("results.empty")}</Text>
            <Button label={t("results.clearFilters")} variant={ButtonVariant.Ghost} onPress={() => dispatch(searchActions.clearFilters())} />
          </View>
        ) : undefined}
        contentContainerStyle={styles.list}
        refreshing={isFetching && !!currentData}
        onRefresh={refetch}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  gap: { gap: space.lg },
  flex: { flex: 1 },
  top: { paddingVertical: space.sm },
  summary: { flex: 1, minHeight: MIN_TOUCH, backgroundColor: colors.surface, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, paddingHorizontal: space.lg, paddingVertical: space.xs, justifyContent: "center" },
  filters: { width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  filtersText: { fontSize: 20, color: colors.ink },
  off: { opacity: 0.4 },
  visa: { flexDirection: "row", alignItems: "center", gap: space.md, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: space.md },
  brand: { color: colors.brand },
  list: { padding: space.lg, gap: space.lg, paddingBottom: space.xxl },
});
