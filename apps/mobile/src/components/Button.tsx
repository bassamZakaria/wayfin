import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from "react-native";
import { MIN_TOUCH, colors, font, radius, space } from "@/theme";

export enum ButtonVariant { Primary = "primary", Ghost = "ghost", Danger = "danger" }

type Props = {
  label: string; onPress: () => void; variant?: ButtonVariant; disabled?: boolean; busy?: boolean;
  accessibilityLabel?: string; accessibilityHint?: string; style?: StyleProp<ViewStyle>;
};

const PRESSED_SCALE = 0.96;

export const Button = ({ label, onPress, variant = ButtonVariant.Primary, disabled, busy, accessibilityLabel, accessibilityHint, style }: Props) => {
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      disabled={off}
      onPress={onPress}
      android_ripple={{ color: colors.line }}
      style={({ pressed }) => [styles.base, styles[variant], off && styles.off, Platform.OS === "ios" && pressed && styles.pressed, style]}
    >
      {busy ? <ActivityIndicator color={variant === ButtonVariant.Primary ? colors.surface : colors.brand} /> : <Text style={[styles.text, text[variant]]}>{label}</Text>}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: { minHeight: MIN_TOUCH + space.xs, borderRadius: radius.pill, paddingHorizontal: space.xl, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  [ButtonVariant.Primary]: { backgroundColor: colors.brand },
  [ButtonVariant.Ghost]: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  [ButtonVariant.Danger]: { backgroundColor: colors.dangerSoft },
  off: { opacity: 0.45 },
  pressed: { transform: [{ scale: PRESSED_SCALE }] },
  text: { fontSize: font.body, fontWeight: "700" },
});

const text = StyleSheet.create({
  [ButtonVariant.Primary]: { color: colors.surface },
  [ButtonVariant.Ghost]: { color: colors.brand },
  [ButtonVariant.Danger]: { color: colors.dangerInk },
});
