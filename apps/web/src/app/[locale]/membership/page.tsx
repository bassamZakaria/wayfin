import { Grid, Stack, Typography } from "@mui/material";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getContent } from "@wayfin/backend";
import { PageSlug } from "@wayfin/types";
import { Finn } from "@/components/Finn";
import { MembershipStatus } from "@/components/MembershipStatus";
import { asLocale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const page = await getContent().getPage(PageSlug.Membership, asLocale((await params).locale));
  return { title: page?.title, description: page?.intro };
};

export default async function MembershipPage({ params }: Props) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);
  const page = await getContent().getPage(PageSlug.Membership, locale);
  await getTranslations("membership");
  return (
    <Grid container spacing={4}>
      <Grid size={{ xs: 12, md: 6 }}>
        <Stack spacing={2}>
          <Finn size={72} />
          <Typography variant="h1" sx={{ fontSize: 32 }}>{page?.title}</Typography>
          <Typography color="text.secondary">{page?.intro}</Typography>
          {page?.sections.map((s) => (
            <section key={s.heading}>
              <Typography variant="h3" component="h2">{s.heading}</Typography>
              <Typography color="text.secondary">{s.body}</Typography>
            </section>
          ))}
        </Stack>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}><MembershipStatus /></Grid>
    </Grid>
  );
}
