"use client";

import type { ReactNode } from "react";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { CssBaseline, GlobalStyles, ThemeProvider } from "@mui/material";
import { colors } from "@wayfin/ui";
import { prefixer } from "stylis";
import rtlPlugin from "stylis-plugin-rtl";
import { Direction } from "@/i18n/routing";
import { createWayfinTheme } from "@/theme";

export const ThemeRegistry = ({ direction, children }: { direction: Direction; children: ReactNode }) => {
  const rtl = direction === Direction.Rtl;
  return (
    <AppRouterCacheProvider options={{ key: rtl ? "muirtl" : "mui", stylisPlugins: rtl ? [prefixer, rtlPlugin] : [] }}>
      <ThemeProvider theme={createWayfinTheme(direction)}>
        <CssBaseline />
        <GlobalStyles styles={{ ":focus-visible": { outline: `3px solid ${colors.accent}`, outlineOffset: 2 }, ".skip-link": { background: colors.surface } }} />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
};
