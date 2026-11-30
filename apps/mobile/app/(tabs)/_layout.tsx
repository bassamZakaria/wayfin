import { Redirect, Tabs } from "expo-router";
import { Text, type ColorValue } from "react-native";
import { usePrefs, useT } from "@/prefs";
import { colors } from "@/theme";

const icon = (glyph: string) => ({ color }: { color: ColorValue }) => <Text style={{ color, fontSize: 20 }} importantForAccessibility="no">{glyph}</Text>;
const homeIcon = icon("⌂");
const tripsIcon = icon("✈");
const profileIcon = icon("◉");

export default function TabsLayout() {
  const t = useT();
  const { onboarded } = usePrefs();
  if (!onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.brandDark, tabBarInactiveTintColor: colors.inkMuted }}>
      <Tabs.Screen name="index" options={{ title: t("nav.home"), tabBarIcon: homeIcon }} />
      <Tabs.Screen name="trips" options={{ title: t("nav.trips"), tabBarIcon: tripsIcon }} />
      <Tabs.Screen name="profile" options={{ title: t("nav.profile"), tabBarIcon: profileIcon }} />
    </Tabs>
  );
}
