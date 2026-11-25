import { Tabs } from "expo-router";
import { Text, type ColorValue } from "react-native";
import { colors } from "@/theme";

const icon = (glyph: string) => ({ color }: { color: ColorValue }) => <Text style={{ color, fontSize: 20 }}>{glyph}</Text>;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: colors.brandDark, tabBarInactiveTintColor: colors.inkMuted,
      tabBarStyle: { position: "absolute", left: 60, right: 60, bottom: 24, borderRadius: 999, height: 62, paddingBottom: 8, borderTopWidth: 0, elevation: 6 },
    }}>
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: icon("⌂") }} />
      <Tabs.Screen name="trips" options={{ title: "My Trips", tabBarIcon: icon("✈") }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: icon("◉") }} />
    </Tabs>
  );
}
