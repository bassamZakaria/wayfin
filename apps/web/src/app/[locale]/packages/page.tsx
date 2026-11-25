import { Grid, Typography } from "@mui/material";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getContent } from "@wayfin/backend";
import { PackageCard } from "@/components/PackageCard";
import { asLocale, routing } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };
export const revalidate = 3600;

export const generateMetadata = async ({ params }: Props) => {
  const t = await getTranslations({ locale: asLocale((await params).locale), namespace: "packages" });
  return { title: t("title"), description: t("intro"), alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}/packages`])) } };
};

export default async function PackagesPage({ params }: Props) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations("packages");
  const list = await getContent().getPackages(locale);
  return (
    <>
      <Typography variant="h1" sx={{ fontSize: 32 }}>{t("title")}</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>{t("intro")}</Typography>
      {list.length === 0 ? <Typography>{t("empty")}</Typography> : (
        <Grid container spacing={2}>
          {list.map((p) => <Grid key={p.id} size={{ xs: 12, sm: 6, md: 4 }}><PackageCard p={p} /></Grid>)}
        </Grid>
      )}
    </>
  );
}
