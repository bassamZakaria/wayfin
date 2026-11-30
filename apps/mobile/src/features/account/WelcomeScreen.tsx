import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SignIn } from "@wayfin/types";
import { Button, ButtonVariant } from "@/components/Button";
import { Field } from "@/components/Field";
import { Finn } from "@/components/Finn";
import { useT } from "@/prefs";
import { MIN_TOUCH, colors, radius, s, space } from "@/theme";
import { useAccount } from "./useAccount";

const leave = () => (router.canGoBack() ? router.back() : router.replace("/"));

export const WelcomeScreen = () => {
  const t = useT();
  const { signIn, busy } = useAccount();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const [tried, setTried] = useState(false);
  const [failed, setFailed] = useState(false);
  const parsed = SignIn.safeParse({ email, name: name.trim() || undefined });

  const submit = async () => {
    setTried(true);
    setFailed(false);
    if (!agree || !parsed.success || busy) return;
    try {
      await signIn(parsed.data);
      leave();
    } catch {
      setFailed(true);
    }
  };

  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView style={s.screen} behavior={Platform.select({ ios: "padding", android: "height" })}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.center}><Finn size={110} /></View>
          <Text style={[s.h1, styles.title]} accessibilityRole="header">{t("welcome.title")}</Text>
          <Field label={t("welcome.emailLabel")} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress"
            error={tried && !parsed.success ? t("welcome.emailInvalid") : undefined} />
          <Field label={t("welcome.nameLabel")} value={name} onChangeText={setName} autoComplete="name" textContentType="name" autoCapitalize="words" />
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: agree }} accessibilityLabel={t("welcome.agree")} onPress={() => setAgree(!agree)} style={styles.agree}>
            <View style={[styles.box, agree && styles.boxOn]}>{agree && <Text style={styles.tick}>✓</Text>}</View>
            <Text style={[s.body, styles.flex]}>{t("welcome.agree")}</Text>
          </Pressable>
          {tried && !agree && <Text style={s.error} accessibilityRole="alert">{t("welcome.agreeRequired")}</Text>}
          {failed && <Text style={s.error} accessibilityRole="alert">{t("common.error")}</Text>}
          <Button label={t("welcome.submit")} onPress={() => void submit()} busy={busy} />
          <Button label={t("welcome.guest")} variant={ButtonVariant.Ghost} onPress={leave} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.xl, gap: space.lg },
  center: { alignItems: "center" },
  title: { textAlign: "center" },
  agree: { minHeight: MIN_TOUCH, flexDirection: "row", alignItems: "center", gap: space.md },
  box: { width: space.xl, height: space.xl, borderRadius: radius.sm, borderWidth: 2, borderColor: colors.brand, alignItems: "center", justifyContent: "center" },
  boxOn: { backgroundColor: colors.brand },
  tick: { color: colors.surface, fontWeight: "700" },
  flex: { flex: 1 },
});
