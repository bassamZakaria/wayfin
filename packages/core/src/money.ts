import type { CurrencyCode } from "@wayfin/types";

/** Demo FX rates from USD. Replace with a rates service in production. */
export const FX_FROM_USD: Record<CurrencyCode, number> = { USD: 1, EUR: 0.92, AED: 3.67, EGP: 48.5 };

const symbolOf = (currency: CurrencyCode): string =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(0).replace(/[\d\s.,]/g, "");

// Hermes (React Native) has no Intl.NumberFormat#formatToParts, so swap the ISO code for the symbol instead.
export const formatMoney = (usdCents: number, currency: CurrencyCode = "USD", locale = "en-US"): string => {
  const symbol = symbolOf(currency);
  return new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "code", maximumFractionDigits: 0 })
    .format((usdCents / 100) * FX_FROM_USD[currency])
    .replace(new RegExp(`${currency}\\s`), /[A-Za-z]/.test(symbol) ? `${symbol} ` : symbol)
    .replace(currency, symbol);
};
