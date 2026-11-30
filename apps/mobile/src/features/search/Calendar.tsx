import { memo, useState } from "react";
import { I18nManager, Pressable, StyleSheet, Text, View } from "react-native";
import { addDays, monthGrid } from "@wayfin/core";
import { Locale, MAX_STAY_NIGHTS } from "@wayfin/types";
import { useFormatDate, usePrefs, useT } from "@/prefs";
import { MIN_TOUCH, colors, font, radius, s, space } from "@/theme";

const SATURDAY = 6;
const SUNDAY = 0;
const DAYS_IN_WEEK = 7;
const MONTHS_IN_YEAR = 12;
const CELL = `${100 / DAYS_IN_WEEK}%` as const;

type Range = { checkIn: string; checkOut?: string };
type Props = { today: string; checkIn?: string; checkOut?: string; onChange: (range: Range) => void };

type DayProps = { iso: string; label: string; edge: boolean; inside: boolean; past: boolean; onPick: (iso: string) => void };

const Day = memo(({ iso, label, edge, inside, past, onPick }: DayProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ selected: edge, disabled: past }}
    disabled={past}
    onPress={() => onPick(iso)}
    style={[styles.cell, inside && styles.inside]}
  >
    <View style={[styles.dot, edge && styles.edge]}>
      <Text style={[s.body, edge && styles.edgeText, past && styles.past]}>{Number(iso.slice(8))}</Text>
    </View>
  </Pressable>
));

export const Calendar = ({ today, checkIn, checkOut, onChange }: Props) => {
  const t = useT();
  const fmt = useFormatDate();
  const { locale } = usePrefs();
  const weekStart = locale === Locale.Ar ? SATURDAY : SUNDAY;
  const start = new Date(`${checkIn ?? today}T00:00:00Z`);
  const [view, setView] = useState({ year: start.getUTCFullYear(), month: start.getUTCMonth() });
  const grid = monthGrid(view.year, view.month, weekStart);
  const monthIso = `${view.year}-${String(view.month + 1).padStart(2, "0")}`;
  const isCurrentMonth = monthIso <= today.slice(0, 7);
  const lastCheckOut = checkIn && !checkOut ? addDays(checkIn, MAX_STAY_NIGHTS) : null;
  const isCheckOut = (iso: string) => !!checkIn && !!lastCheckOut && iso > checkIn && iso <= lastCheckOut;
  const pick = (iso: string) => (checkIn && isCheckOut(iso) ? onChange({ checkIn, checkOut: iso }) : onChange({ checkIn: iso }));
  const move = (delta: number) => setView(({ year, month }) => {
    const m = month + delta;
    return { year: year + Math.floor(m / MONTHS_IN_YEAR), month: ((m % MONTHS_IN_YEAR) + MONTHS_IN_YEAR) % MONTHS_IN_YEAR };
  });
  const weekdays = Array.from({ length: DAYS_IN_WEEK }, (_, i) => fmt(`2026-11-${String(1 + ((weekStart + i) % DAYS_IN_WEEK)).padStart(2, "0")}`, { weekday: "narrow" }));

  return (
    <View style={styles.box}>
      <View style={s.between}>
        <Pressable accessibilityRole="button" accessibilityLabel={t("search.prevMonth")} accessibilityState={{ disabled: isCurrentMonth }} disabled={isCurrentMonth} onPress={() => move(-1)} style={[styles.nav, isCurrentMonth && styles.navOff]}>
          <Text style={styles.navText}>{I18nManager.isRTL ? "›" : "‹"}</Text>
        </Pressable>
        <Text style={s.strong} accessibilityRole="header" accessibilityLiveRegion="polite">{fmt(`${monthIso}-01`, { month: "long", year: "numeric" })}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={t("search.nextMonth")} onPress={() => move(1)} style={styles.nav}>
          <Text style={styles.navText}>{I18nManager.isRTL ? "‹" : "›"}</Text>
        </Pressable>
      </View>
      <View style={styles.grid} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {weekdays.map((d, i) => <Text key={i} style={[styles.cell, styles.weekday]}>{d}</Text>)}
      </View>
      <View style={styles.grid}>
        {grid.map((iso, i) => iso ? (
          <Day
            key={iso}
            iso={iso}
            label={t("search.chooseDay", { date: fmt(iso, { weekday: "long", month: "long", day: "numeric" }), role: isCheckOut(iso) ? t("search.checkOut") : t("search.checkIn") })}
            edge={iso === checkIn || iso === checkOut}
            inside={!!checkIn && !!checkOut && iso > checkIn && iso < checkOut}
            past={iso < today}
            onPick={pick}
          />
        ) : <View key={`e${i}`} style={styles.cell} />)}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: space.sm, gap: space.sm },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: CELL, height: MIN_TOUCH, alignItems: "center", justifyContent: "center" },
  weekday: { height: space.xl, textAlign: "center", fontSize: font.small, color: colors.inkMuted },
  inside: { backgroundColor: colors.brandSoft },
  dot: { width: MIN_TOUCH - 4, height: MIN_TOUCH - 4, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  edge: { backgroundColor: colors.brand },
  edgeText: { color: colors.surface, fontWeight: "700" },
  past: { color: colors.line },
  nav: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: "center", justifyContent: "center" },
  navOff: { opacity: 0.3 },
  navText: { fontSize: 26, color: colors.ink },
});
