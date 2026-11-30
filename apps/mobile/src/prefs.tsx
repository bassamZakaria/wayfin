import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { Alert, I18nManager } from "react-native";
import { formatIsoDate, formatMoney, localeTag } from "@wayfin/core";
import { messages, translate, type MessageKey, type Values } from "@wayfin/i18n";
import { CurrencyCode, Locale } from "@wayfin/types";
import { StoreKey, readItem, writeItem } from "./storage";
import Constants, { ExecutionEnvironment } from "expo-constants";

export type Prefs = { locale: Locale; onboarded: boolean };

const ONBOARDED = "1";

const deviceLocale = (): Locale => (Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith(Locale.Ar) ? Locale.Ar : Locale.En);

export const loadPrefs = async (): Promise<Prefs> => {
  const [locale, onboarded] = await Promise.all([readItem(StoreKey.Locale), readItem(StoreKey.Onboarded)]).catch(() => [null, null]);
  return { locale: locale === Locale.En || locale === Locale.Ar ? locale : deviceLocale(), onboarded: onboarded === ONBOARDED };
};

// isRTL is read once at startup while forceRTL persists for the next launch, so always persist the choice and compare with the running layout.
// Expo Go resets the RTL flag on every launch, so a restart never flips the layout there; only real builds can.
const inExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export const needsDirectionRestart = (locale: Locale): boolean => {
  const rtl = locale === Locale.Ar;
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  return !inExpoGo && I18nManager.isRTL !== rtl;
};

export const askForRestart = (locale: Locale) => Alert.alert(translate(messages[locale], locale, "profile.restart"));

type PrefsCtx = Prefs & { setLocale: (l: Locale) => void; finishOnboarding: () => void };
const Ctx = createContext<PrefsCtx | null>(null);

export const PrefsProvider = ({ initial, children }: { initial: Prefs; children: ReactNode }) => {
  const [prefs, setPrefs] = useState(initial);
  const setLocale = useCallback((locale: Locale) => {
    setPrefs((p) => ({ ...p, locale }));
    void writeItem(StoreKey.Locale, locale).catch(() => undefined);
    if (needsDirectionRestart(locale)) askForRestart(locale);
  }, []);
  const finishOnboarding = useCallback(() => {
    setPrefs((p) => ({ ...p, onboarded: true }));
    void writeItem(StoreKey.Onboarded, ONBOARDED).catch(() => undefined);
  }, []);
  const value = useMemo(() => ({ ...prefs, setLocale, finishOnboarding }), [prefs, setLocale, finishOnboarding]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const usePrefs = (): PrefsCtx => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePrefs must be used inside <PrefsProvider>");
  return ctx;
};

export const useT = () => {
  const { locale } = usePrefs();
  return useCallback((key: MessageKey, values?: Values) => translate(messages[locale], locale, key, values), [locale]);
};

export const useMoney = () => {
  const { locale } = usePrefs();
  return useCallback((cents: number, currency: CurrencyCode = CurrencyCode.enum.USD) => formatMoney(cents, currency, localeTag(locale)), [locale]);
};

export const useFormatDate = () => {
  const { locale } = usePrefs();
  return useCallback((iso: string, opts: Intl.DateTimeFormatOptions) => formatIsoDate(iso, locale, opts), [locale]);
};
