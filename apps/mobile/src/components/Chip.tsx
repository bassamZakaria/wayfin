import { Pressable, StyleSheet, Text } from "react-native";
import { MIN_TOUCH, colors, font, radius, space } from "@/theme";

export const Chip = ({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress} style={[styles.chip, selected && styles.on]}>
    <Text style={[styles.text, selected && styles.onText]}>{label}</Text>
  </Pressable>
);

export const Tag = ({ label, background, color }: { label: string; background: string; color: string }) => (
  <Text style={[styles.tag, { backgroundColor: background, color }]}>{label}</Text>
);

const styles = StyleSheet.create({
  chip: { minHeight: MIN_TOUCH, paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, justifyContent: "center" },
  on: { backgroundColor: colors.brand, borderColor: colors.brand },
  text: { fontSize: font.small, color: colors.ink, fontWeight: "500" },
  onText: { color: colors.surface },
  tag: { alignSelf: "flex-start", overflow: "hidden", borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2, fontSize: 12, fontWeight: "600" },
});
