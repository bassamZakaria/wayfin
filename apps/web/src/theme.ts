"use client";

import { createTheme } from "@mui/material/styles";
import { colors, radius } from "@wayfin/ui";
import type { Direction } from "./i18n/routing";

export const createWayfinTheme = (direction: Direction) =>
  createTheme({
    direction,
    palette: {
      primary: { main: colors.brand, dark: colors.brandDark, contrastText: colors.surface },
      secondary: { main: colors.accent, light: colors.accentSoft, contrastText: colors.surface },
      success: { main: colors.success },
      error: { main: colors.danger },
      warning: { main: colors.star },
      background: { default: colors.canvas, paper: colors.surface },
      text: { primary: colors.ink, secondary: colors.inkMuted },
      divider: colors.line,
    },
    shape: { borderRadius: radius.md },
    typography: {
      fontFamily: "var(--font-latin), var(--font-arabic), system-ui, sans-serif",
      h1: { fontSize: "2.25rem", fontWeight: 600, lineHeight: 1.2 },
      h2: { fontSize: "1.5rem", fontWeight: 600, lineHeight: 1.25 },
      h3: { fontSize: "1.15rem", fontWeight: 600 },
      button: { textTransform: "none", fontWeight: 600 },
    },
    components: {
      MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: radius.pill, paddingInline: 20 } } },
      MuiCard: { defaultProps: { variant: "outlined" }, styleOverrides: { root: { borderRadius: radius.lg } } },
      MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
      MuiPaper: { styleOverrides: { rounded: { borderRadius: radius.lg } } },
      MuiLink: { defaultProps: { underline: "hover" } },
    },
  });
