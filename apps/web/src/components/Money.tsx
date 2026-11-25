"use client";

import { useLocale } from "next-intl";
import { formatMoney, localeTag } from "@wayfin/core";
import type { CurrencyCode } from "@wayfin/types";
import { asLocale } from "@/i18n/routing";

export const useMoney = () => {
  const locale = asLocale(useLocale());
  return (cents: number, currency: CurrencyCode = "USD") => formatMoney(cents, currency, localeTag(locale));
};

export const Money = ({ cents, currency }: { cents: number; currency?: CurrencyCode }) => {
  const format = useMoney();
  return <bdi>{format(cents, currency)}</bdi>;
};
