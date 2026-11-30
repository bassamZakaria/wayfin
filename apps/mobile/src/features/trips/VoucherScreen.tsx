import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { skipToken } from "@reduxjs/toolkit/query";
import { useBookingQuery } from "@wayfin/api/native";
import { nightsBetween } from "@wayfin/core";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/Button";
import { Finn, FinnSays } from "@/components/Finn";
import { ErrorRetry, Loading, Notice } from "@/components/States";
import { SupportLink } from "@/components/SupportLink";
import { useAccount } from "@/features/account/useAccount";
import { useFormatDate, useMoney, useT } from "@/prefs";
import { colors, s, space } from "@/theme";
import { BookingStatusTag } from "./BookingStatusTag";

const NOT_FOUND = 404;

export const VoucherScreen = ({ id }: { id: string }) => {
  const t = useT();
  const money = useMoney();
  const fmt = useFormatDate();
  const { signedIn, ready } = useAccount();
  const { data: booking, isLoading, isError, error, refetch } = useBookingQuery(signedIn ? id : skipToken);
  const day = (iso: string) => fmt(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const body = !ready ? <Loading /> : !signedIn ? (
    <><Notice text={t("trips.signIn")} /><Button label={t("profile.signIn")} onPress={() => router.push("/welcome")} /></>
  ) : isError && error && "status" in error && error.status === NOT_FOUND ? <Notice text={t("common.notFound")} tone={colors.dangerSoft} />
    : isError ? <ErrorRetry onRetry={refetch} /> : isLoading || !booking ? <Loading /> : (
    <>
      <View style={s.row}><Finn size={56} /><Text style={[s.h1, styles.flex]} accessibilityRole="header">{t("trip.confirmed")}</Text></View>
      <View style={[s.card, styles.card]}>
        <View style={s.between}>
          <View style={styles.flex}>
            <Text style={s.muted}>{t("trip.embassy")}</Text>
            <Text style={s.h2}>{booking.hotelName ?? booking.hotelId}</Text>
            {booking.roomName ? <Text style={s.body}>{booking.roomName}</Text> : null}
          </View>
          <BookingStatusTag status={booking.status} />
        </View>
        {[
          [t("trip.bookingNumber"), booking.voucherCode],
          [t("trip.pin"), booking.pin],
          [t("trip.leadGuest"), booking.leadGuest],
          [t("trip.dates"), t("search.range", { start: day(booking.checkIn), end: day(booking.checkOut), nights: nightsBetween(booking.checkIn, booking.checkOut) })],
          [t("trip.guests"), t("search.partySummary", booking.travellers)],
          [t("price.totalForStay"), money(booking.total)],
        ].map(([k, v]) => (
          <View key={k} accessible style={styles.row}><Text style={s.muted}>{k}</Text><Text style={s.strong} selectable>{v}</Text></View>
        ))}
      </View>
      <FinnSays>
        <Text style={s.body}>{t("hotel.help")}</Text>
        <SupportLink message={t("support.booking", { code: booking.voucherCode })} />
      </FinnSays>
    </>
  );

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton />
        {body}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.lg },
  flex: { flex: 1 },
  card: { padding: space.lg, gap: space.md },
  row: { gap: 2 },
});
