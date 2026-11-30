import { Pressable, StyleSheet, Text, View } from "react-native";
import { useT } from "@/prefs";
import { MIN_TOUCH, colors, radius, s, space } from "@/theme";

type Props = { label: string; hint?: string; value: number; min: number; max: number; onChange: (n: number) => void };

export const Stepper = ({ label, hint, value, min, max, onChange }: Props) => {
  const t = useT();
  return (
    <View style={[s.between, styles.row]}>
      <View><Text style={s.body}>{label}</Text>{hint ? <Text style={s.muted}>{hint}</Text> : null}</View>
      <View style={s.row}>
        <Pressable accessibilityRole="button" accessibilityLabel={t("search.decrease", { what: label })} accessibilityState={{ disabled: value <= min }} disabled={value <= min} onPress={() => onChange(value - 1)} style={[styles.btn, value <= min && styles.off]}>
          <Text style={styles.glyph}>−</Text>
        </Pressable>
        <Text style={[s.strong, styles.value]} accessibilityLabel={`${label} ${value}`}>{value}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={t("search.increase", { what: label })} accessibilityState={{ disabled: value >= max }} disabled={value >= max} onPress={() => onChange(value + 1)} style={[styles.btn, value >= max && styles.off]}>
          <Text style={styles.glyph}>+</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { paddingVertical: space.sm },
  btn: { width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  off: { opacity: 0.3 },
  glyph: { fontSize: 20, color: colors.ink },
  value: { minWidth: space.xl, textAlign: "center" },
});
