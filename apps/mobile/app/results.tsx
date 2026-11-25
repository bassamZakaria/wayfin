import { Image } from "expo-image";
import { router } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { selectSearchQuery, useAppSelector, useSearchHotelsQuery } from "@wayfin/api";
import { applyFilters, formatMoney, formatStayRange } from "@wayfin/core";
import { colors, s, space } from "@/theme";

export default function Results() {
  const q = useAppSelector(selectSearchQuery);
  const filters = useAppSelector((x) => x.search.filters);
  const label = useAppSelector((x) => x.search.destinationLabel);
  const isMember = useAppSelector((x) => x.session.plan !== "free");
  const { data = [], isFetching } = useSearchHotelsQuery(q!, { skip: !q });
  const offers = applyFilters(data, filters);
  if (!q) return null;

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <View style={[s.pad, { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 }]}>
        <Pressable accessibilityLabel="Back" onPress={() => router.back()} style={[s.ghostBtn, { backgroundColor: colors.surface, paddingHorizontal: 14 }]}><Text>‹</Text></Pressable>
        <Pressable onPress={() => router.push("/search")} style={[s.card, { flex: 1, padding: 10, alignItems: "center", borderRadius: 999 }]}>
          <Text style={{ fontWeight: "700" }}>{label}</Text>
          <Text style={s.muted}>{formatStayRange(q.checkIn, q.checkOut)} · {q.travellers.adults + q.travellers.children} guest · {q.travellers.rooms} room</Text>
        </Pressable>
      </View>
      <FlatList data={isFetching ? [] : offers} keyExtractor={(o) => o.hotel.id}
        contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: 120 }}
        ListEmptyComponent={<Text style={[s.muted, { textAlign: "center", marginTop: 40 }]}>{isFetching ? "Finding member prices…" : "No hotels match."}</Text>}
        renderItem={({ item: o }) => (
          <Pressable accessibilityRole="link" accessibilityLabel={o.hotel.name} onPress={() => router.push({ pathname: "/hotel/[id]", params: { id: o.hotel.id } })} style={s.card}>
            <Image source={o.hotel.images[0]} style={{ aspectRatio: 3 / 2 }} contentFit="cover" transition={200} />
            <View style={{ position: "absolute", top: 12, left: 12, backgroundColor: colors.brand, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
              <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12 }}>Members save {o.savingPercent}%</Text>
            </View>
            <View style={{ padding: space.lg, gap: 4 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Text style={s.h2}>{o.hotel.name}</Text><Text style={{ color: colors.star }}>{"★".repeat(o.hotel.stars)}</Text></View>
              <Text style={s.muted}>{o.room.name}</Text>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
                <Text style={{ fontSize: 12, color: o.room.refundable ? colors.success : colors.danger }}>{o.room.refundable ? "Free cancellation" : "Non-refundable"}</Text>
                <View style={{ alignItems: "flex-end" }}>
                  <Text><Text style={[s.muted, { textDecorationLine: "line-through" }]}>{formatMoney(o.publicTotal)} </Text><Text style={{ fontWeight: "700", fontSize: 17, color: isMember ? colors.ink : colors.brand }}>{isMember ? formatMoney(o.memberTotal) : "🔒 Reveal price"}</Text></Text>
                  <Text style={[s.muted, { fontSize: 11 }]}>Total incl. taxes & fees</Text>
                </View>
              </View>
            </View>
          </Pressable>
        )} />
    </SafeAreaView>
  );
}
