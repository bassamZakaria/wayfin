import { colors, radius } from "@wayfin/ui";
import { Box, Grid, Rating, Stack, Typography } from "@mui/material";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getContent } from "@wayfin/backend";
import { CardLink } from "@/components/links";
import { SearchLauncher } from "@/components/search/SearchLauncher";
import { asLocale, localeAlternates, routing } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; id: string }> };
export const revalidate = 86400;

const scrim = `linear-gradient(to top, ${colors.overlay}E0, ${colors.overlay}00 62%)`;

export const generateStaticParams = async () => {
  const list = await getContent().getDestinations(routing.defaultLocale);
  return routing.locales.flatMap((locale) => list.map((d) => ({ locale, id: d.id })));
};

export const generateMetadata = async ({ params }: Props) => {
  const { locale, id } = await params;
  const d = await getContent().getDestination(id, asLocale(locale));
  const t = await getTranslations({ locale: asLocale(locale), namespace: "destinations" });
  if (!d) return {};
  return {
    title: t("hotelsIn", { city: d.destination.city }), description: d.destination.blurb, openGraph: { images: [d.destination.imageUrl] },
    alternates: { languages: localeAlternates(`/destinations/${id}`) },
  };
};

export default async function DestinationPage({ params }: Props) {
  const { locale: raw, id } = await params;
  const locale = asLocale(raw);
  setRequestLocale(locale);
  const t = await getTranslations();
  const d = await getContent().getDestination(id, locale);
  if (!d) notFound();
  return (
    <Stack spacing={3}>
      <Box sx={{ position: "relative", height: { xs: 200, md: 300 }, borderRadius: 5.5, overflow: "hidden" }}>
        <Image src={d.destination.imageUrl} alt="" fill sizes="100vw" style={{ objectFit: "cover" }} priority />
        <Box sx={{ position: "absolute", inset: 0, background: scrim }} />
        <Box sx={{ position: "absolute", insetInline: 20, bottom: 16, color: "common.white" }}>
          <Typography variant="h1" sx={{ fontSize: { xs: 28, md: 40 } }}>{t("destinations.hotelsIn", { city: d.destination.city })}</Typography>
          <Typography>{d.destination.blurb}</Typography>
        </Box>
      </Box>
      <SearchLauncher label={t("destinations.search", { city: d.destination.city })} />
      <Grid container spacing={2} component="ul" sx={{ listStyle: "none", p: 0 }}>
        {d.hotels.map((h) => (
          <Grid component="li" key={h.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <CardLink href={`/hotels/${h.id}`}>
              <Box sx={{ position: "relative", height: 160, width: "100%" }}><Image src={h.images[0] ?? ""} alt="" fill sizes="(min-width: 900px) 33vw, 100vw" style={{ objectFit: "cover" }} /></Box>
              <Stack sx={{ p: 1.5, gap: 0.5, width: "100%" }}>
                <Typography component="h2" sx={{ fontWeight: 600 }}>{h.name}</Typography>
                <Rating value={h.stars} readOnly size="small" aria-label={t("hotel.stars", { count: h.stars })} />
                <Typography variant="body2" color="text.secondary"><bdi>{h.address}</bdi></Typography>
                <Typography variant="body2" color="secondary" sx={{ fontWeight: 600 }}>{t("hotel.pickDates")}</Typography>
              </Stack>
            </CardLink>
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}
