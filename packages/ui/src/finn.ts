/** Finn the whale: SVG shapes as data so web (<svg>) and mobile (react-native-svg) draw the same mascot. */
export enum FinnShapeKind { Path = "path", Circle = "circle" }
export const FINN_VIEWBOX = "0 0 120 96";
export const finnShapes = [
  { kind: FinnShapeKind.Path, d: "M14 58c0-22 20-38 46-38s44 14 44 34c0 18-16 30-40 30H34C22 84 14 74 14 58z", fill: "#3B1244" },
  { kind: FinnShapeKind.Path, d: "M24 66c8 8 22 12 38 12s28-4 36-12c-6 10-20 16-36 16S30 76 24 66z", fill: "#F3EAF7" },
  { kind: FinnShapeKind.Path, d: "M100 48c6-6 12-8 16-6-2 6-6 10-12 12z", fill: "#2A0C31" },
  { kind: FinnShapeKind.Circle, cx: 44, cy: 50, r: 5, fill: "#FFFFFF" },
  { kind: FinnShapeKind.Circle, cx: 45, cy: 51, r: 2.5, fill: "#15100F" },
  { kind: FinnShapeKind.Path, d: "M38 62q6 5 12 0", fill: "none", stroke: "#FFFFFF", strokeWidth: 2.5 },
  { kind: FinnShapeKind.Path, d: "M58 20c0-8 4-14 4-14s4 6 2 14", fill: "none", stroke: "#B98ACF", strokeWidth: 3 },
] as const;
