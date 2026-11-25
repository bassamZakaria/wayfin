import { router } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAllHotelsQuery, useBookingsQuery } from "@wayfin/api";
import { formatMoney, formatStayRange } from "@wayfin/core";
import { useAuth } from "@/AuthContext";
import { Finn } from "@/components/Finn";
import { s, space } from "@/theme";

export default function Trips() {
  const { user } = useAuth();
  const { data = [] } = useBookingsQuery(user?.uid, { skip: !user });
  const { data: hotels = [] } = useAllHotelsQuery();
  return (
    <SafeAreaView style={[s.screen, s.pad]} edges={["top"]}>
      <Text style={[s.h1, { marginTop: space.md }]} accessibilityRole="header">My Trips</Text>
      {data.length === 0 ? (
        <View style={{ alignItems: "center", marginTop: 80, gap: 8 }}>
          <Finn size={120} />
          <Text style={s.h2}>No trips yet</Text>
          <Text style={s.muted}>Your next adventure awaits…</Text>
          <Pressable onPress={() => router.push("/")} style={[s.ghostBtn, { marginTop: 8 }]}><Text style={{ fontWeight: "600" }}>Start exploring</Text></Pressable>
        </View>
      ) : (
        <FlatList data={data} keyExtractor={(b) => b.id} contentContainerStyle={{ gap: space.md, paddingVertical: space.lg }} renderItem={({ item }) => (
          <View style={[s.card, { padding: space.lg }]}>
            <Text style={s.h2}>{hotels.find((h) => h.id === item.hotelId)?.name}</Text>
            <Text style={s.muted}>{formatStayRange(item.checkIn, item.checkOut)} · {formatMoney(item.total)}</Text>
            <Text style={{ marginTop: 6, fontFamily: "Menlo" }}>Voucher {item.voucherCode}</Text>
          </View>
        )} />
      )}
    </SafeAreaView>
  );
}
