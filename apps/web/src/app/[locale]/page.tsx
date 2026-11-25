import { Box, Grid, Stack, Typography } from "@mui/material";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getContent } from "@wayfin/backend";
import { PageSlug } from "@wayfin/types";
import { DestinationCard } from "@/components/DestinationCard";
import { Greeting } from "@/components/Greeting";
import { PackageCard } from "@/components/PackageCard";
import { TextLink } from "@/components/links";
import { SearchLauncher } from "@/components/search/SearchLauncher";
import { asLocale } from "@/i18n/routing";

export const revalidate = 3600;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const content = getContent();
  const [destinations, packages, how] = await Promise.all([content.getDestinations(locale), content.getPackages(locale), content.getPage(PageSlug.HowItWorks, locale)]);
  const hero = destinations[0];

  return (
    <Stack spacing={6}>
      <Grid container spacing={4} sx={{ alignItems: "center" }}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Greeting />
          <Typography variant="h1" sx={{ fontSize: { xs: 30, md: 44 }, my: 1.5 }}>{t("title")}</Typography>
          <Typography color="text.secondary" sx={{ mb: 3, maxWidth: "52ch", display: { xs: "none", md: "block" } }}>{t("subtitle")}</Typography>
          <SearchLauncher />
        </Grid>
        {hero && (
          <Grid size={{ md: 5 }} sx={{ display: { xs: "none", md: "block" } }}>
            <Box sx={{ position: "relative", height: 320, borderRadius: 5.5, overflow: "hidden" }}>
              <Image src={hero.imageUrl} alt="" fill sizes="40vw" style={{ objectFit: "cover" }} priority />
            </Box>
          </Grid>
        )}
      </Grid>

      <Box component="section" aria-labelledby="trending">
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline", mb: 1.5 }}>
          <Typography id="trending" variant="h2">{t("trending")}</Typography>
          <TextLink href="/destinations" sx={{ fontWeight: 600 }}>{t("seeAll")}</TextLink>
        </Stack>
        <Box component="ul" tabIndex={0} aria-labelledby="trending" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridAutoFlow: "column", gridAutoColumns: { xs: "85%", sm: "45%", md: "calc((100% - 32px) / 3)" }, gap: 2, overflowX: "auto", scrollSnapType: "x mandatory", pb: 1 }}>
          {destinations.map((d, i) => (
            <Box component="li" key={d.id} sx={{ scrollSnapAlign: "start" }}><DestinationCard d={d} cta={t("explore")} priority={i === 0} /></Box>
          ))}
        </Box>
      </Box>

      {packages.length > 0 && (
        <Box component="section" aria-labelledby="deals">
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline", mb: 1.5 }}>
            <Typography id="deals" variant="h2">{t("dealsTitle")}</Typography>
            <TextLink href="/packages" sx={{ fontWeight: 600 }}>{t("seeAll")}</TextLink>
          </Stack>
          <Grid container spacing={2}>
            {packages.slice(0, 3).map((p) => <Grid key={p.id} size={{ xs: 12, sm: 6, md: 4 }}><PackageCard p={p} /></Grid>)}
          </Grid>
        </Box>
      )}

      {how && (
        <Box component="section" aria-labelledby="how">
          <Typography id="how" variant="h2" sx={{ mb: 2 }}>{t("howTitle")}</Typography>
          <Box component="ol" sx={{ p: 0, m: 0, listStyle: "none", display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(4, 1fr)" }, gap: 2, counterReset: "step" }}>
            {how.sections.map((s) => (
              <Box component="li" key={s.heading} sx={{ bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: 5.5, p: 2.5, counterIncrement: "step", "&::before": { content: "counter(step)", display: "inline-grid", placeItems: "center", width: 28, height: 28, borderRadius: "50%", bgcolor: "secondary.light", color: "primary.main", fontWeight: 700, mb: 1 } }}>
                <Typography component="h3" sx={{ fontWeight: 600 }}>{s.heading}</Typography>
                <Typography variant="body2" color="text.secondary">{s.body}</Typography>
              </Box>
            ))}
          </Box>
          <TextLink href={`/info/${PageSlug.HowItWorks}`} sx={{ display: "inline-block", mt: 1.5, fontWeight: 600 }}>{t("howLink")}</TextLink>
        </Box>
      )}
    </Stack>
  );
}
