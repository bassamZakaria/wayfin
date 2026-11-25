import { getTranslations, setRequestLocale } from "next-intl/server";
import { Typography } from "@mui/material";
import { asLocale } from "@/i18n/routing";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations("home");
  return <Typography variant="h1">{t("title")}</Typography>;
}
