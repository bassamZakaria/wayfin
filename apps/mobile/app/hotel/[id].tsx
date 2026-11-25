import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { selectSearchQuery, useAppSelector, useHotelQuery } from "@wayfin/api";
import { bestOffer, formatMoney, nightsBetween } from "@wayfin/core";
import { Finn } from "@/components/Finn";
import { colors, s, space } from "@/theme";

export default function HotelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: hotel } = useHotelQuery(id);
  const q = useAppSelector(selectSearchQuery);
  const isMember = useAppSelector((x) => x.session.plan !== "free");
  if (!hotel) return <SafeAreaView style={s.screen}><Text style={[s.pad, s.muted]}>Loading…</Text></SafeAreaView>;
  const nights = q ? nightsBetween(q.checkIn, q.checkOut) : 1;
  const offer = bestOffer(hotel, nights || 1, q?.travellers ?? { adults: 1, children: 0, rooms: 1 });
  const saving = offer ? offer.publicTotal - offer.memberTotal : 0;

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {hotel.images.map((src) => <Image key={src} source={src} style={{ width: 400, aspectRatio: 4 / 3 }} contentFit="cover" />)}
        </ScrollView>
        <View style={[s.pad, { gap: space.md, marginTop: space.lg }]}>
          <Text style={s.h1}>{hotel.name}</Text>
          <Text style={{ color: colors.star }}>{"★".repeat(hotel.stars)}</Text>
          <Text style={s.muted}>📍 {hotel.address}</Text>
          {offer && (
            <View style={{ backgroundColor: colors.brandSoft, borderRadius: 22, padding: space.lg, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View><Text style={{ fontSize: 11, fontWeight: "800", color: colors.brandDark, letterSpacing: 1 }}>WAYFIN MEMBER PRICE · {offer.savingPercent}% OFF</Text>
                <Text style={{ fontSize: 24, fontWeight: "700", color: colors.brandDark }}>You save {formatMoney(saving)}</Text></View>
              <Finn size={56} />
            </View>
          )}
          <Text style={s.h2}>About</Text>
          <Text style={[s.body, { color: colors.inkMuted, lineHeight: 22 }]}>{hotel.about}</Text>
          <Pressable onPress={() => Linking.openURL(`https://wa.me/201000000000?text=${encodeURIComponent(`Question about ${hotel.name}`)}`)} style={[s.ghostBtn, { alignSelf: "flex-start", backgroundColor: colors.surface }]}>
            <Text>💬 Ask a human on WhatsApp</Text>
          </Pressable>
        </View>
      </ScrollView>
      <SafeAreaView edges={["top"]} style={{ position: "absolute", left: space.lg }}>
        <Pressable accessibilityLabel="Back" onPress={() => router.back()} style={[s.ghostBtn, { backgroundColor: colors.surface, paddingHorizontal: 14 }]}><Text>‹</Text></Pressable>
      </SafeAreaView>
      {offer && (
        <SafeAreaView edges={["bottom"]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line }}>
          <View style={[s.pad, { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: space.md }]}>
            <View><Text style={s.muted}>Total for your stay</Text>
              <Text><Text style={[s.muted, { textDecorationLine: "line-through" }]}>{formatMoney(offer.publicTotal)} </Text><Text style={{ fontSize: 20, fontWeight: "700" }}>{formatMoney(offer.memberTotal)}</Text></Text></View>
            <Pressable onPress={() => isMember ? router.push("/trips") : router.push({ pathname: "/paywall", params: { saving: String(saving) } })} style={[s.btn, { paddingHorizontal: 28 }]}>
              <Text style={s.btnText}>Book now</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      )}
    </View>
  );
}
