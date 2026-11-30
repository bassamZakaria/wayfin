import { router } from "expo-router";
import { memo, useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View, type ListRenderItem } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { skipToken } from "@reduxjs/toolkit/query";
import { useMyBookingsQuery } from "@wayfin/api/native";
import { nightsBetween } from "@wayfin/core";
import type { Booking } from "@wayfin/types";
import { Button } from "@/components/Button";
import { Finn } from "@/components/Finn";
import { ErrorRetry, Loading } from "@/components/States";
import { useAccount } from "@/features/account/useAccount";
import { useFormatDate, useMoney, useT } from "@/prefs";
import { MIN_TOUCH, colors, radius, s, space } from "@/theme";
import { localToday } from "../search/useStaySearch";
import { BookingStatusTag, STATUS_KEYS } from "./BookingStatusTag";

enum TripTab { Upcoming = "upcoming", Past = "past" }
const TABS = [TripTab.Upcoming, TripTab.Past];
const keyOf = (b: Booking) => b.id;

const TripCard = memo(({ booking, onOpen }: { booking: Booking; onOpen: (id: string) => void }) => {
  const t = useT();
  const money = useMoney();
  const fmt = useFormatDate();
  const day = (iso: string) => fmt(iso, { day: "numeric", month: "short", year: "numeric" });
  const name = booking.hotelName ?? booking.hotelId;
  const dates = t("search.range", { start: day(booking.checkIn), end: day(booking.checkOut), nights: nightsBetween(booking.checkIn, booking.checkOut) });
  const number = `${t("trip.bookingNumber")}: ${booking.voucherCode}`;
  const label = [name, dates, number, t(STATUS_KEYS[booking.status]), money(booking.total)].join(", ");
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => onOpen(booking.id)} style={[s.card, styles.card]}>
      <View style={styles.flex}>
        <Text style={s.strong}>{name}</Text>
        <Text style={s.muted}>{dates}</Text>
        <Text style={s.muted}>{number}</Text>
      </View>
      <View style={styles.end}>
        <BookingStatusTag status={booking.status} />
        <Text style={s.strong}>{money(booking.total)}</Text>
      </View>
    </Pressable>
  );
});

const Empty = ({ title, body, action, onAction, sleepy }: { title: string; body?: string; action: string; onAction: () => void; sleepy?: boolean }) => (
  <View style={styles.empty}>
    <Finn size={110} sleepy={sleepy} />
    <Text style={s.h2}>{title}</Text>
    {body ? <Text style={s.muted}>{body}</Text> : null}
    <Button label={action} onPress={onAction} />
  </View>
);

export const TripsScreen = () => {
  const t = useT();
  const { signedIn, ready } = useAccount();
  const [tab, setTab] = useState(TripTab.Upcoming);
  const { data, isLoading, isError, refetch } = useMyBookingsQuery(signedIn ? undefined : skipToken);
  const [pulling, setPulling] = useState(false);
  const pull = useCallback(() => {
    setPulling(true);
    void refetch().finally(() => setPulling(false));
  }, [refetch]);
  const open = useCallback((id: string) => router.push({ pathname: "/booking/[id]", params: { id } }), []);
  const renderItem = useCallback<ListRenderItem<Booking>>(({ item }) => <TripCard booking={item} onOpen={open} />, [open]);
  const today = localToday();

  const body = !ready ? <Loading /> : !signedIn ? (
    <Empty title={t("trips.signIn")} action={t("profile.signIn")} onAction={() => router.push("/welcome")} sleepy />
  ) : isError ? <ErrorRetry onRetry={refetch} /> : isLoading || !data ? <Loading /> : data.length === 0 ? (
    <Empty title={t("trips.empty")} body={t("trips.emptyBody")} action={t("trips.start")} onAction={() => router.navigate("/")} sleepy />
  ) : (
    <>
      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map((id) => (
          <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} accessibilityLabel={t(`trips.${id}`)} onPress={() => setTab(id)} style={[styles.tab, tab === id && styles.tabOn]}>
            <Text style={[s.strong, tab === id && styles.tabOnText]}>{t(`trips.${id}`)}</Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={data.filter((b) => (tab === TripTab.Upcoming ? b.checkOut >= today : b.checkOut < today)).sort((a, b) => a.checkIn.localeCompare(b.checkIn))}
        keyExtractor={keyOf}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={s.muted}>{t("trips.noneInTab")}</Text>}
        refreshing={pulling}
        onRefresh={pull}
      />
    </>
  );

  return (
    <SafeAreaView style={[s.screen, s.pad]} edges={["top"]}>
      <Text style={[s.h1, styles.title]} accessibilityRole="header">{t("trips.title")}</Text>
      {body}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  title: { marginVertical: space.md },
  flex: { flex: 1, gap: space.xs },
  end: { alignItems: "flex-end", gap: space.sm },
  card: { flexDirection: "row", gap: space.md, padding: space.lg },
  empty: { alignItems: "center", gap: space.md, marginTop: space.xxl },
  tabs: { flexDirection: "row", backgroundColor: colors.surface, borderRadius: radius.pill, padding: space.xs, borderWidth: 1, borderColor: colors.line },
  tab: { flex: 1, minHeight: MIN_TOUCH, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  tabOn: { backgroundColor: colors.brand },
  tabOnText: { color: colors.surface },
  list: { gap: space.md, paddingVertical: space.lg, paddingBottom: 120 },
});
