import Svg, { Circle, Path } from "react-native-svg";
import { FINN_VIEWBOX, finnShapes } from "@wayfin/ui";

/** Same shape data as web's <Finn/>, drawn with react-native-svg. */
export const Finn = ({ size = 56 }: { size?: number }) => (
  <Svg viewBox={FINN_VIEWBOX} width={size} height={(size * 96) / 120} accessibilityElementsHidden importantForAccessibility="no">
    {finnShapes.map((sh, i) =>
      sh.kind === "circle"
        ? <Circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} fill={sh.fill} />
        : <Path key={i} d={sh.d} fill={sh.fill} stroke={"stroke" in sh ? sh.stroke : undefined} strokeWidth={"strokeWidth" in sh ? sh.strokeWidth : undefined} strokeLinecap="round" />,
    )}
  </Svg>
);
