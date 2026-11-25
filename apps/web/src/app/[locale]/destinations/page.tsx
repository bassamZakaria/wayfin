import { Grid, Typography } from "@mui/material";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getContent } from "@wayfin/backend";
import { DestinationCard } from "@/components/DestinationCard";
import { asLocale, routing } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };
export const revalidate = 3600;

export const generateMetadata = async ({ params }: Props) => {
  const t = await getTranslations({ locale: asLocale((await params).locale), namespace: "destinations" });
  return { title: t("title"), description: t("intro"), alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}/destinations`])) } };
};

export default async function DestinationsPage({ params }: Props) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations();
  const list = await getContent().getDestinations(locale);
  return (
    <>
      <Typography variant="h1" sx={{ fontSize: 32 }}>{t("destinations.title")}</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>{t("destinations.intro")}</Typography>
      <Grid container spacing={2} component="ul" sx={{ listStyle: "none", p: 0 }}>
        {list.map((d, i) => <Grid component="li" key={d.id} size={{ xs: 12, sm: 6, md: 4 }}><DestinationCard d={d} cta={t("destinations.hotels", { count: d.hotelCount })} priority={i < 3} /></Grid>)}
      </Grid>
    </>
  );
}
