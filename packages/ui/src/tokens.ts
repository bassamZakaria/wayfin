/**
 * Design tokens: the one thing web and mobile UI share. Web reads them via theme.css (Tailwind v4 @theme),
 * mobile reads them as plain values in StyleSheet. tokens.test.ts keeps the two in sync.
 */
export const colors = {
  brand: "#3B1244",
  brandDark: "#2A0C31",
  brandSoft: "#EBF3F4",
  accent: "#7A3E9D",
  accentSoft: "#F3EAF7",
  ink: "#15100F",
  inkMuted: "#70615C",
  surface: "#FFFFFF",
  canvas: "#F4FAFB",
  line: "#E2EAEC",
  success: "#2E8B7A",
  successInk: "#1E6B5E",
  successSoft: "#E6F4EF",
  danger: "#C2410C",
  dangerInk: "#9A3412",
  dangerSoft: "#FBEAE3",
  star: "#E9A23B",
  overlay: "#2A0C31",
} as const;

export const radius = { sm: 8, md: 14, lg: 22, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const font = { body: 15, small: 13, title: 28, heading: 20 } as const;

export type ColorToken = keyof typeof colors;
