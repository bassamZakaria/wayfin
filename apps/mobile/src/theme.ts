import { StyleSheet } from "react-native";
import { colors, font, radius, space } from "@wayfin/ui";

export { colors, font, radius, space };

export const MIN_TOUCH = 44;

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  pad: { paddingHorizontal: space.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: "hidden", borderWidth: 1, borderColor: colors.line },
  h1: { fontSize: font.title, fontWeight: "600", color: colors.ink, textAlign: "left" },
  h2: { fontSize: font.heading, fontWeight: "600", color: colors.ink, textAlign: "left" },
  body: { fontSize: font.body, color: colors.ink, textAlign: "left" },
  strong: { fontSize: font.body, color: colors.ink, fontWeight: "600", textAlign: "left" },
  muted: { fontSize: font.small, color: colors.inkMuted, textAlign: "left" },
  error: { fontSize: font.small, color: colors.dangerInk, textAlign: "left" },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.md },
  input: {
    minHeight: MIN_TOUCH, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: space.md,
    fontSize: font.body, color: colors.ink, backgroundColor: colors.surface, textAlign: "auto",
  },
  inputError: { borderColor: colors.danger },
});
