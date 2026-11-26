import { Stack, Typography } from "@mui/material";
import { useLocale } from "next-intl";
import { formatMoney, localeTag } from "@wayfin/core";
import { CurrencyCode } from "@wayfin/types";
import { asLocale } from "@/i18n/routing";

export const useMoney = () => {
  const locale = asLocale(useLocale());
  return (cents: number, currency: CurrencyCode = CurrencyCode.enum.USD) => formatMoney(cents, currency, localeTag(locale));
};

export const Money = ({ cents, currency }: { cents: number; currency?: CurrencyCode }) => {
  const format = useMoney();
  return <bdi>{format(cents, currency)}</bdi>;
};

export const PriceTotal = ({ total, publicTotal }: { total: number; publicTotal?: number }) => (
  <Stack direction="row" sx={{ gap: 1, alignItems: "baseline" }}>
    {publicTotal !== undefined && publicTotal > total && <Typography component="s" color="text.secondary" variant="body2"><Money cents={publicTotal} /></Typography>}
    <Typography sx={{ fontWeight: 700, fontSize: 20 }}><Money cents={total} /></Typography>
  </Stack>
);
