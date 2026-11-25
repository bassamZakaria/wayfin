import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { messages } from "@wayfin/i18n";
import { asLocale, routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = asLocale(hasLocale(routing.locales, requested) ? requested : routing.defaultLocale);
  return { locale, messages: messages[locale] };
});
