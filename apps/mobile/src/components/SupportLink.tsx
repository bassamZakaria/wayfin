import { Linking, Pressable, StyleSheet, Text } from "react-native";
import { supportWhatsApp } from "@/config";
import { useT } from "@/prefs";
import { MIN_TOUCH, colors, font } from "@/theme";

export const SupportLink = ({ message }: { message: string }) => {
  const t = useT();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={t("hotel.whatsapp")} onPress={() => void Linking.openURL(supportWhatsApp(message)).catch(() => undefined)} style={styles.link}>
      <Text style={styles.text}>💬 {t("hotel.whatsapp")}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  link: { minHeight: MIN_TOUCH, justifyContent: "center", alignSelf: "flex-start" },
  text: { fontSize: font.body, fontWeight: "600", color: colors.accent },
});
