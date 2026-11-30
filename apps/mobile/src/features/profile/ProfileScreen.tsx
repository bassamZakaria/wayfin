import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePlan, useSaveMyProfileMutation } from "@wayfin/api/native";
import { Locale } from "@wayfin/types";
import { Button, ButtonVariant } from "@/components/Button";
import { Field } from "@/components/Field";
import { SupportLink } from "@/components/SupportLink";
import { useAccount } from "@/features/account/useAccount";
import { usePrefs, useT } from "@/prefs";
import { MIN_TOUCH, colors, radius, s, space } from "@/theme";

const initials = (name: string) => name.split(/\s+/).map((p) => p[0] ?? "").join("").slice(0, 2).toUpperCase();

const Row = ({ label, value, onPress }: { label: string; value?: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={value ? `${label}, ${value}` : label} onPress={onPress} style={styles.row}>
    <Text style={s.body}>{label}</Text>
    <Text style={s.muted}>{value}</Text>
  </Pressable>
);

const NameEditor = ({ current, onDone }: { current: string; onDone: () => void }) => {
  const t = useT();
  const [name, setName] = useState(current);
  const [save, { isLoading, isError }] = useSaveMyProfileMutation();
  const valid = name.trim().length > 0;
  const submit = async () => {
    if (!valid || isLoading) return;
    const res = await save({ fullName: name.trim() });
    if (!("error" in res)) onDone();
  };
  return (
    <View style={styles.gap}>
      <Field label={t("profile.fullName")} value={name} onChangeText={setName} hint={t("profile.nameOnce")} autoComplete="name" autoCapitalize="words" error={isError ? t("common.error") : undefined} />
      <Button label={t("profile.save")} onPress={() => void submit()} busy={isLoading} disabled={!valid} />
    </View>
  );
};

export const ProfileScreen = () => {
  const t = useT();
  const { locale, setLocale } = usePrefs();
  const plan = usePlan();
  const { profile, signedIn, ready, signOut, busy } = useAccount();
  const [editing, setEditing] = useState(false);
  const [failed, setFailed] = useState(false);
  const name = profile?.fullName ?? profile?.email ?? t("profile.guest");
  const other = locale === Locale.Ar ? Locale.En : Locale.Ar;

  const leave = async () => {
    setFailed(false);
    try { await signOut(); } catch { setFailed(true); }
  };

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={s.row}>
          <View style={styles.avatar} importantForAccessibility="no"><Text style={styles.avatarText}>{initials(name)}</Text></View>
          <View style={styles.flex}>
            <Text style={s.h1} accessibilityRole="header">{name}</Text>
            {profile?.email ? <Text style={s.muted}>{profile.email}</Text> : null}
          </View>
        </View>
        {signedIn && profile && (editing
          ? <NameEditor current={profile.fullName} onDone={() => setEditing(false)} />
          : <Button label={t("profile.edit")} variant={ButtonVariant.Ghost} onPress={() => setEditing(true)} />)}
        <Text style={s.muted} accessibilityRole="header">{t("profile.account")}</Text>
        <View style={s.card}><Row label={t("profile.membership")} value={t(`membership.${plan}`)} onPress={() => router.push("/membership")} /></View>
        <Text style={s.muted} accessibilityRole="header">{t("profile.preferences")}</Text>
        <View style={s.card}><Row label={t("profile.language")} value={t("nav.language")} onPress={() => setLocale(other)} /></View>
        <Text style={s.muted} accessibilityRole="header">{t("nav.support")}</Text>
        <View style={[s.card, styles.support]}><Text style={s.body}>{t("hotel.help")}</Text><SupportLink message={t("support.hello")} /></View>
        {failed && <Text style={s.error} accessibilityRole="alert">{t("common.error")}</Text>}
        {ready && (signedIn
          ? <Button label={t("profile.signOut")} variant={ButtonVariant.Danger} onPress={() => void leave()} busy={busy} />
          : <Button label={t("profile.signIn")} onPress={() => router.push("/welcome")} />)}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.lg, paddingBottom: 120 },
  gap: { gap: space.md },
  flex: { flex: 1 },
  avatar: { width: 56, height: 56, borderRadius: radius.pill, backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.brand, fontWeight: "700", fontSize: 18 },
  row: { minHeight: MIN_TOUCH + space.md, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: space.lg },
  support: { padding: space.lg, gap: space.xs },
});
