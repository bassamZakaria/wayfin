import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "@mui/material";
import { Provider } from "react-redux";
import type { ReactElement } from "react";
import { createMockDataSource, makeStore, type AppStore } from "@wayfin/api";
import { createMockAuthClient, type AuthUser } from "@wayfin/auth";
import { AuthProvider } from "@/components/Providers";
import { messages } from "@wayfin/i18n";
import { Locale } from "@wayfin/types";
import { Direction } from "@/i18n/routing";
import { createWayfinTheme } from "@/theme";

export const renderWithProviders = (ui: ReactElement, { locale = Locale.En, store = makeStore(createMockDataSource(), { apiBaseUrl: "http://localhost" }), user = null }: { locale?: Locale; store?: AppStore; user?: AuthUser | null } = {}) => ({
  store,
  ...render(ui, {
    wrapper: ({ children }) => (
      <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="UTC">
        <ThemeProvider theme={createWayfinTheme(locale === Locale.Ar ? Direction.Rtl : Direction.Ltr)}>
          <Provider store={store}>
            <AuthProvider value={{ user, client: createMockAuthClient(), ready: true }}>{children}</AuthProvider>
          </Provider>
        </ThemeProvider>
      </NextIntlClientProvider>
    ),
  }),
});
