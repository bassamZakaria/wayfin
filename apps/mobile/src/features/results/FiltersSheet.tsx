import { router } from "expo-router";
import { useState, type ReactNode } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { skipToken } from "@reduxjs/toolkit/query";
import { initialFilters, searchActions, useSearchStaysQuery } from "@wayfin/api/native";
import { stayPriceBounds } from "@wayfin/core";
import { RefundFilter, SortKey, type Filters } from "@wayfin/types";
import { Button, ButtonVariant } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { useMoney, useT } from "@/prefs";
import { useMobileDispatch, useMobileSelector } from "@/store";
import { colors, s, space } from "@/theme";
import type { MessageKey } from "@wayfin/i18n";
import { useStaySearch } from "../search/useStaySearch";

const STAR_OPTIONS = [5, 4, 3, 2, 1];
const PRICE_STEPS = 4;
const SORT_LABELS: Record<SortKey, MessageKey> = {
  [SortKey.enum["stars-desc"]]: "filters.sortStars", [SortKey.enum["price-asc"]]: "filters.sortPriceAsc",
  [SortKey.enum["price-desc"]]: "filters.sortPriceDesc", [SortKey.enum["saving-desc"]]: "filters.sortSaving",
};
const REFUND_LABELS: Record<RefundFilter, MessageKey> = {
  [RefundFilter.enum.refundable]: "filters.refundable", [RefundFilter.enum["non-refundable"]]: "filters.nonRefundable",
};

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={styles.section}>
    <Text style={s.strong} accessibilityRole="header">{title}</Text>
    <View style={styles.wrap}>{children}</View>
  </View>
);

export const FiltersSheet = () => {
  const t = useT();
  const money = useMoney();
  const dispatch = useMobileDispatch();
  const filters = useMobileSelector((st) => st.search.filters);
  const search = useStaySearch();
  const { currentData } = useSearchStaysQuery(search ?? skipToken);
  const bounds = currentData ? stayPriceBounds(currentData) : null;
  const [draft, setDraft] = useState<Filters>(filters);
  const caps = bounds && bounds.max > bounds.min
    ? Array.from({ length: PRICE_STEPS }, (_, i) => Math.round(bounds.min + ((bounds.max - bounds.min) * (i + 1)) / PRICE_STEPS))
    : [];

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={s.h2} accessibilityRole="header">{t("filters.title")}</Text>
        <TextInput accessibilityLabel={t("filters.name")} placeholder={t("filters.name")} placeholderTextColor={colors.inkMuted} value={draft.text ?? ""} onChangeText={(text) => setDraft({ ...draft, text: text || undefined })} style={s.input} />
        <Section title={t("filters.sort")}>
          {SortKey.options.map((k) => <Chip key={k} label={t(SORT_LABELS[k])} selected={draft.sort === k} onPress={() => setDraft({ ...draft, sort: k })} />)}
        </Section>
        <Section title={t("filters.refund")}>
          {RefundFilter.options.map((r) => <Chip key={r} label={t(REFUND_LABELS[r])} selected={draft.refund.includes(r)} onPress={() => setDraft({ ...draft, refund: toggle(draft.refund, r) })} />)}
        </Section>
        <Section title={t("filters.rating")}>
          {STAR_OPTIONS.map((n) => <Chip key={n} label={t("filters.stars", { count: n })} selected={draft.stars.includes(n)} onPress={() => setDraft({ ...draft, stars: toggle(draft.stars, n) })} />)}
        </Section>
        {caps.length > 0 && (
          <Section title={t("filters.price")}>
            <Chip label={t("filters.anyPrice")} selected={draft.priceMax === undefined} onPress={() => setDraft({ ...draft, priceMin: undefined, priceMax: undefined })} />
            {caps.map((cap) => <Chip key={cap} label={t("filters.upTo", { amount: money(cap) })} selected={draft.priceMax === cap} onPress={() => setDraft({ ...draft, priceMin: undefined, priceMax: cap })} />)}
          </Section>
        )}
      </ScrollView>
      <View style={[s.between, styles.footer]}>
        <Button label={t("filters.clear")} variant={ButtonVariant.Ghost} onPress={() => setDraft({ ...initialFilters, visaReady: filters.visaReady })} />
        <Button label={t("filters.show")} onPress={() => { dispatch(searchActions.setFilters(draft)); router.back(); }} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: space.lg, gap: space.xl },
  section: { gap: space.sm },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  footer: { padding: space.lg, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.surface },
});
