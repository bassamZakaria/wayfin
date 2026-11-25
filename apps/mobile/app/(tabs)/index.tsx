import { Image } from "expo-image";
import { router } from "expo-router";
import { FlatList, Pressable, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { searchActions, useAppDispatch, useDestinationsQuery } from "@wayfin/api";
import { useAuth } from "@/AuthContext";
import { colors, s, space } from "@/theme";

export default function Home() {
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const { data = [] } = useDestinationsQuery();
  const cardW = width * 0.78;
  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <View style={[s.pad, { gap: 4, marginTop: space.md }]}>
        <Text style={s.muted}>Welcome back</Text>
        <Text style={[s.body, { fontWeight: "600" }]}>{user && !user.isAnonymous ? user.displayName : "Guest"}</Text>
        <Text style={[s.h1, { marginTop: 6 }]} accessibilityRole="header">Where do you want to go?</Text>
        <Pressable accessibilityRole="search" onPress={() => router.push("/search")} style={{ marginTop: space.md, backgroundColor: colors.surface, borderRadius: 16, padding: 14 }}>
          <Text style={s.muted}>⌕  Find a hotel or destination</Text>
        </Pressable>
        <Text style={[s.h2, { marginTop: space.xl }]}>Trending destinations</Text>
      </View>
      <FlatList horizontal data={data} keyExtractor={(d) => d.id} showsHorizontalScrollIndicator={false}
        snapToInterval={cardW + space.lg} decelerationRate="fast" contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.lg, paddingVertical: space.md }}
        renderItem={({ item }) => (
          <Pressable accessibilityLabel={`Explore ${item.city}`} onPress={() => { dispatch(searchActions.setWhere({ id: item.id, label: item.city })); router.push("/search"); }}
            style={[s.card, { width: cardW, aspectRatio: 3 / 4 }]}>
            <Image source={item.imageUrl} style={{ flex: 1 }} contentFit="cover" transition={200} />
            <View style={{ position: "absolute", left: 16, bottom: 16 }}>
              <Text style={{ color: "#fff", fontSize: 13 }}>{item.country}</Text>
              <Text style={{ color: "#fff", fontSize: 24, fontWeight: "700" }}>{item.city}</Text>
              <View style={{ marginTop: 6, backgroundColor: colors.brand, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, alignSelf: "flex-start" }}><Text style={{ color: "#fff", fontWeight: "600", fontSize: 12 }}>Explore →</Text></View>
            </View>
          </Pressable>
        )} />
    </SafeAreaView>
  );
}
