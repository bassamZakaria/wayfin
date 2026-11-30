import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { FINN_VIEWBOX, FinnShapeKind, finnShapes } from "@wayfin/ui";
import { colors, radius, s, space } from "@/theme";

const SLEEPY_PUPIL = 4;
const FINN_RATIO = 96 / 120;

export const Finn = ({ size = 56, sleepy = false }: { size?: number; sleepy?: boolean }) => (
  <Svg viewBox={FINN_VIEWBOX} width={size} height={size * FINN_RATIO} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    {finnShapes.map((sh, i) =>
      sh.kind === FinnShapeKind.Circle
        ? <Circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} fill={sleepy && i === SLEEPY_PUPIL ? "transparent" : sh.fill} />
        : <Path key={i} d={sh.d} fill={sh.fill} stroke={"stroke" in sh ? sh.stroke : undefined} strokeWidth={"strokeWidth" in sh ? sh.strokeWidth : undefined} strokeLinecap="round" />,
    )}
  </Svg>
);

export const FinnSays = ({ children }: { children: ReactNode }) => (
  <View style={styles.row}>
    <Finn size={44} />
    <View style={styles.bubble} accessibilityLiveRegion="polite">
      {typeof children === "string" ? <Text style={s.body}>{children}</Text> : children}
    </View>
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-end", gap: space.md },
  bubble: { flexShrink: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, borderBottomStartRadius: space.xs, paddingHorizontal: space.lg, paddingVertical: space.sm },
});
