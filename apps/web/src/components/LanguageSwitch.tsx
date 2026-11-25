"use client";

import { Button } from "@mui/material";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Locale } from "@wayfin/types";
import { Link, usePathname } from "@/i18n/navigation";

export const LanguageSwitch = () => {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const other = useLocale() === Locale.Ar ? Locale.En : Locale.Ar;
  return (
    <Button component={Link} href={query ? `${pathname}?${query}` : pathname} locale={other} variant="outlined" size="small" aria-label={t("languageLabel")} lang={other}>
      {t("language")}
    </Button>
  );
};
