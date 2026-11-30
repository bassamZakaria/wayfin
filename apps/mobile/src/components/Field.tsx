import { Text, TextInput, View, type TextInputProps } from "react-native";
import { colors, s, space } from "@/theme";

type Props = Omit<TextInputProps, "style"> & { label: string; hint?: string; error?: string };

export const Field = ({ label, hint, error, ...input }: Props) => (
  <View style={{ gap: space.xs }}>
    <Text style={s.strong}>{label}</Text>
    <TextInput accessibilityLabel={label} accessibilityHint={error ?? hint} placeholderTextColor={colors.inkMuted} style={[s.input, error ? s.inputError : null]} {...input} />
    {error ? <Text style={s.error} accessibilityLiveRegion="polite">{error}</Text> : hint ? <Text style={s.muted}>{hint}</Text> : null}
  </View>
);
