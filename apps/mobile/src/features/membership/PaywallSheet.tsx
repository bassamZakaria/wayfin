import { router } from "expo-router";
import { ScrollView, StyleSheet, Text } from "react-native";
import { MEMBER_SESSION_KEY, useSetMemberSessionMutation } from "@wayfin/api/native";
import { Finn } from "@/components/Finn";
import { useMoney, useT } from "@/prefs";
import { colors, s, space } from "@/theme";
import { PlanPicker, useResetOnUnmount } from "./PlanPicker";

export const PaywallSheet = ({ savingCents }: { savingCents: number }) => {
  const t = useT();
  const money = useMoney();
  const [, { reset, isLoading }] = useSetMemberSessionMutation({ fixedCacheKey: MEMBER_SESSION_KEY });
  useResetOnUnmount(() => { if (!isLoading) reset(); });
  return (
    <ScrollView style={s.screen} contentContainerStyle={styles.content}>
      <Finn size={72} />
      <Text style={[s.h2, styles.center]} accessibilityRole="header">{t("paywall.title")}</Text>
      {savingCents > 0 && <Text style={[s.muted, styles.center]}>{t("paywall.save", { amount: money(savingCents) })}</Text>}
      <PlanPicker onSubscribed={() => router.back()} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.xl, gap: space.lg, alignItems: "stretch", backgroundColor: colors.canvas },
  center: { textAlign: "center", alignSelf: "center" },
});
