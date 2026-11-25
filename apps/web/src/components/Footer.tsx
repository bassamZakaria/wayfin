import { Box, Container, Grid, Link as MuiLink, Stack, Typography } from "@mui/material";
import { getTranslations } from "next-intl/server";
import { PageSlug } from "@wayfin/types";
import { TextLink } from "./links";
import { supportWhatsApp } from "@/lib/backend";

export const Footer = async () => {
  const t = await getTranslations();
  const groups = [
    { title: t("footer.company"), links: [{ href: `/info/${PageSlug.About}`, label: t("pages.about") }, { href: `/info/${PageSlug.HowItWorks}`, label: t("pages.how-it-works") }, { href: "/packages", label: t("nav.packages") }] },
    { title: t("footer.help"), links: [{ href: `/info/${PageSlug.Faq}`, label: t("pages.faq") }, { href: `/info/${PageSlug.Membership}`, label: t("pages.membership") }] },
    { title: t("footer.legal"), links: [{ href: `/info/${PageSlug.Privacy}`, label: t("pages.privacy") }, { href: `/info/${PageSlug.Terms}`, label: t("pages.terms") }] },
  ];
  return (
    <Box component="footer" sx={{ borderTop: 1, borderColor: "divider", mt: 8, py: 5, pb: { xs: 14, md: 5 }, bgcolor: "background.paper" }}>
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography sx={{ fontWeight: 700, color: "primary.main" }} lang="en">Wayfin</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{t("footer.tagline")}</Typography>
            <MuiLink href={supportWhatsApp("Hi Wayfin")} target="_blank" rel="noopener" variant="body2" sx={{ display: "inline-block", mt: 1 }}>{t("hotel.whatsapp")}</MuiLink>
          </Grid>
          {groups.map((g) => (
            <Grid key={g.title} size={{ xs: 6, md: 2.66 }}>
              <Typography variant="subtitle2" component="h2">{g.title}</Typography>
              <Stack component="ul" spacing={0.75} sx={{ listStyle: "none", p: 0, mt: 1 }}>
                {g.links.map((l) => <li key={l.href}><TextLink href={l.href} variant="body2" color="text.secondary">{l.label}</TextLink></li>)}
              </Stack>
            </Grid>
          ))}
        </Grid>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 4 }}>{t("footer.rights", { year: new Date().getFullYear() })}</Typography>
      </Container>
    </Box>
  );
};
