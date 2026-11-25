import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, Locale } from "@wayfin/types";

export enum Direction { Rtl = "rtl", Ltr = "ltr" }

export const routing = defineRouting({ locales: [Locale.Ar, Locale.En], defaultLocale: DEFAULT_LOCALE });

export const dirOf = (locale: Locale): Direction => (locale === Locale.Ar ? Direction.Rtl : Direction.Ltr);

export const asLocale = (value: string): Locale => (value === Locale.En ? Locale.En : Locale.Ar);

export const localeAlternates = (path: string): Record<Locale, string> =>
  Object.fromEntries(routing.locales.map((l) => [l, `/${l}${path}`])) as Record<Locale, string>;
