/**
 * Design tokens: the one thing web and mobile UI share. Web reads them via theme.css (Tailwind v4 @theme),
 * mobile reads them as plain values in StyleSheet. tokens.test.ts keeps the two in sync.
 */
export const colors = {
  brand: "#0E6B78",       // deep teal
  brandDark: "#0A4F59",
  brandSoft: "#E3F3F4",
  accent: "#F4A259",      // warm sand, member badges
  ink: "#14212B",
  inkMuted: "#5B6B76",
  surface: "#FFFFFF",
  canvas: "#F5F7F8",
  line: "#E3E8EB",
  success: "#1F8A4C",
  danger: "#C2410C",
  star: "#E9A23B",
} as const;

export const radius = { sm: 8, md: 14, lg: 22, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const font = { body: 15, small: 13, title: 28, heading: 20 } as const;

export type ColorToken = keyof typeof colors;
