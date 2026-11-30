import { router } from "expo-router";
import { I18nManager, Pressable, StyleSheet, Text } from "react-native";
import { useT } from "@/prefs";
import { MIN_TOUCH, colors, radius } from "@/theme";

export const BackButton = () => {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t("nav.back")} onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} style={styles.btn} hitSlop={4}>
      <Text style={styles.glyph}>{I18nManager.isRTL ? "›" : "‹"}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  btn: { width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  glyph: { fontSize: 24, color: colors.ink, lineHeight: 26 },
});
