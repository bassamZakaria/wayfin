import type { CurrencyCode } from "@wayfin/types";

/** Demo FX rates from USD. Replace with a rates service in production. */
export const FX_FROM_USD: Record<CurrencyCode, number> = { USD: 1, EUR: 0.92, AED: 3.67, EGP: 48.5 };

const symbolOf = (currency: CurrencyCode): string =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, currencyDisplay: "narrowSymbol" }).formatToParts(0).find((p) => p.type === "currency")?.value ?? currency;

/** Format USD cents in the chosen display currency, whole units. */
export const formatMoney = (usdCents: number, currency: CurrencyCode = "USD", locale = "en-US"): string =>
  new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 })
    .formatToParts((usdCents / 100) * FX_FROM_USD[currency])
    .map((p) => (p.type === "currency" ? symbolOf(currency) : p.value))
    .join("");
