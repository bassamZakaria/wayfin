import { StyleSheet } from "react-native";
import { colors, radius, space } from "@wayfin/ui";

export { colors, radius, space };

/** Shared tokens → native styles. Same values as web's theme.css. */
export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  pad: { paddingHorizontal: space.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: "hidden" },
  h1: { fontSize: 30, fontWeight: "600", color: colors.ink, lineHeight: 36 },
  h2: { fontSize: 18, fontWeight: "600", color: colors.ink },
  body: { fontSize: 15, color: colors.ink },
  muted: { fontSize: 13, color: colors.inkMuted },
  btn: { backgroundColor: colors.brand, borderRadius: radius.pill, paddingVertical: 14, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  ghostBtn: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, paddingVertical: 10, paddingHorizontal: 20 },
});
