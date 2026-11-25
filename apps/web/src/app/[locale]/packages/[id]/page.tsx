import { Box, Chip, Grid, Paper, Stack, Typography } from "@mui/material";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getContent, getSupplier } from "@wayfin/backend";
import { formatMoney, localeTag } from "@wayfin/core";
import { PackageBook } from "@/components/PackageBook";
import { TextLink } from "@/components/links";
import { TicketStub } from "@/components/TicketStub";
import { asLocale, routing } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; id: string }> };
export const revalidate = 3600;

export const generateStaticParams = async () => {
  const list = await getContent().getPackages(routing.defaultLocale);
  return routing.locales.flatMap((locale) => list.map((p) => ({ locale, id: p.id })));
};

export const generateMetadata = async ({ params }: Props) => {
  const { locale, id } = await params;
  const p = await getContent().getPackage(id, asLocale(locale));
  return p ? { title: p.title, description: p.summary, openGraph: { images: [p.imageUrl] }, alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}/packages/${id}`])) } } : {};
};

export default async function PackagePage({ params }: Props) {
  const { locale: raw, id } = await params;
  const locale = asLocale(raw);
  setRequestLocale(locale);
  const t = await getTranslations();
  const p = await getContent().getPackage(id, locale);
  if (!p) notFound();
  const hotel = await getSupplier().getHotel(p.hotelId, locale);
  const date = (iso: string) => new Intl.DateTimeFormat(localeTag(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  return (
    <Grid container spacing={4}>
      <Grid size={{ xs: 12, md: 7 }}>
        <Box sx={{ position: "relative", height: { xs: 220, md: 360 }, borderRadius: 5.5, overflow: "hidden" }}>
          <Image src={p.imageUrl} alt="" fill sizes="(min-width: 900px) 60vw, 100vw" style={{ objectFit: "cover" }} priority />
        </Box>
        <Typography variant="h1" sx={{ fontSize: { xs: 26, md: 34 }, mt: 2 }}>{p.title}</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>{p.summary}</Typography>
        <Typography variant="h2" sx={{ mt: 3, mb: 1 }}>{t("packages.includes")}</Typography>
        <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
          <Chip label={t("packages.nights", { nights: p.nights })} color="secondary" />
          {p.extras.map((e) => <Chip key={e} label={t(`packages.extra.${e}`)} variant="outlined" />)}
        </Stack>
        {hotel && (
          <>
            <Typography variant="h2" sx={{ mt: 3, mb: 1 }}>{t("packages.hotel")}</Typography>
            <TextLink href={`/hotels/${hotel.id}`} sx={{ fontWeight: 600 }}>{hotel.name}</TextLink>
            <Typography variant="body2" color="text.secondary"><bdi>{hotel.address}</bdi></Typography>
          </>
        )}
      </Grid>
      <Grid size={{ xs: 12, md: 5 }}>
        <Paper variant="outlined" sx={{ p: 2.5, position: { md: "sticky" }, top: 16 }}>
          <Stack spacing={2}>
            <Paper variant="outlined" sx={{ display: "flex", overflow: "hidden", borderRadius: 5.5 }}>
              <Stack sx={{ flex: 1, p: 2 }}>
                <Typography variant="caption" color="text.secondary">{t("packages.nights", { nights: p.nights })}</Typography>
                <Typography sx={{ fontWeight: 700, color: "success.main" }}>{t("price.youSave", { amount: formatMoney(p.publicTotal - p.priceTotal, p.currency, localeTag(locale)) })}</Typography>
              </Stack>
              <TicketStub publicTotal={p.publicTotal} memberTotal={p.priceTotal} />
            </Paper>
            <Typography variant="body2" color="text.secondary">{t("packages.valid", { from: date(p.validFrom), to: date(p.validTo) })}</Typography>
            <PackageBook p={p} />
          </Stack>
        </Paper>
      </Grid>
    </Grid>
  );
}
