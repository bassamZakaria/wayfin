import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MEMBER_SESSION_KEY, usePlan, useSetMemberSessionMutation } from "@wayfin/api/native";
import { Plan } from "@wayfin/types";
import { BackButton } from "@/components/BackButton";
import { Button, ButtonVariant } from "@/components/Button";
import { Notice } from "@/components/States";
import { useAccount } from "@/features/account/useAccount";
import { useT } from "@/prefs";
import { colors, s, space } from "@/theme";
import { PlanPicker, useResetOnUnmount } from "./PlanPicker";

export const MembershipScreen = () => {
  const t = useT();
  const plan = usePlan();
  const { signedIn, ready } = useAccount();
  const [setSession, { isLoading, isError, reset }] = useSetMemberSessionMutation({ fixedCacheKey: MEMBER_SESSION_KEY });
  useResetOnUnmount(reset);
  const [done, setDone] = useState<string | null>(null);
  const cancel = async () => {
    if (isLoading) return;
    setDone(null);
    const res = await setSession(Plan.enum.free);
    if (!("error" in res)) setDone(t("membership.cancelled"));
  };
  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton />
        <Text style={s.h1} accessibilityRole="header">{t("profile.membership")}</Text>
        <View style={[s.card, styles.box]}><Text style={s.strong}>{t("membership.current", { plan: t(`membership.${plan}`) })}</Text></View>
        {done && <Notice text={done} tone={colors.successSoft} />}
        {isError && plan !== Plan.enum.free && <Text style={s.error} accessibilityRole="alert">{t("common.error")}</Text>}
        {!ready ? null : !signedIn ? (
          <Button label={t("profile.signIn")} onPress={() => router.push("/welcome")} />
        ) : plan === Plan.enum.free ? (
          <PlanPicker onSubscribed={() => setDone(t("paywall.subscribed"))} />
        ) : (
          <Button label={t("membership.cancel")} variant={ButtonVariant.Danger} onPress={() => void cancel()} busy={isLoading} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.lg },
  box: { padding: space.lg },
});
