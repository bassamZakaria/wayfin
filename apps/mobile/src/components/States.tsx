import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useT } from "@/prefs";
import { colors, radius, s, space } from "@/theme";
import { Button, ButtonVariant } from "./Button";

export const Loading = ({ label }: { label?: string }) => {
  const t = useT();
  const text = label ?? t("common.loading");
  return (
    <View style={styles.center} accessible accessibilityRole="progressbar" accessibilityLabel={text}>
      <ActivityIndicator color={colors.brand} />
      <Text style={s.muted}>{text}</Text>
    </View>
  );
};

export const ErrorRetry = ({ onRetry, message, disabled }: { onRetry: () => void; message?: string; disabled?: boolean }) => {
  const t = useT();
  return (
    <View style={styles.error} accessibilityRole="alert">
      <Text style={[s.body, styles.errorText]}>{message ?? t("common.error")}</Text>
      <Button label={t("common.retry")} variant={ButtonVariant.Ghost} onPress={onRetry} disabled={disabled} />
    </View>
  );
};

export const Notice = ({ text, tone = colors.brandSoft }: { text: string; tone?: string }) => (
  <View style={[styles.notice, { backgroundColor: tone }]} accessibilityLiveRegion="polite"><Text style={s.body}>{text}</Text></View>
);

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center", gap: space.sm, paddingVertical: space.xxl },
  error: { backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: space.lg, gap: space.md },
  errorText: { color: colors.dangerInk },
  notice: { borderRadius: radius.md, padding: space.lg },
});
