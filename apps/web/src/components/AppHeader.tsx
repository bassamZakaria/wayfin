import { AppBar, Box, Container, Stack, Toolbar, Typography } from "@mui/material";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { BoxLink, ButtonLink } from "./links";
import { Finn } from "./Finn";
import { LanguageSwitch } from "./LanguageSwitch";

export const AppHeader = async () => {
  const t = await getTranslations("nav");
  const links = [
    { href: "/destinations", label: t("destinations") },
    { href: "/packages", label: t("packages") },
    { href: "/trips", label: t("trips") },
    { href: "/membership", label: t("membership") },
  ];
  return (
    <AppBar position="static" color="transparent" elevation={0}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 2 }}>
          <BoxLink href="/" sx={{ display: "flex", alignItems: "center", gap: 1, color: "primary.main", textDecoration: "none" }}>
            <Finn size={34} />
            <Typography component="span" sx={{ fontWeight: 700, fontSize: 20 }} lang="en">Wayfin</Typography>
          </BoxLink>
          <Box component="nav" aria-label={t("mainNav")} sx={{ marginInlineStart: "auto", display: { xs: "none", md: "block" } }}>
            <Stack direction="row" spacing={1} component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
              {links.map((l) => (
                <li key={l.href}><ButtonLink href={l.href} color="inherit" sx={{ color: "text.secondary", fontWeight: 500 }}>{l.label}</ButtonLink></li>
              ))}
              <li><ButtonLink href="/profile" color="inherit" sx={{ color: "text.secondary", fontWeight: 500 }}>{t("profile")}</ButtonLink></li>
            </Stack>
          </Box>
          <Box sx={{ marginInlineStart: { xs: "auto", md: 0 } }}>
            <Suspense><LanguageSwitch /></Suspense>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};
