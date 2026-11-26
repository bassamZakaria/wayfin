"use client";

import { Alert, Avatar, Box, Button, Divider, List, ListItemButton, ListItemText, ListSubheader, Paper, Stack, Typography } from "@mui/material";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Locale, PageSlug, Plan } from "@wayfin/types";
import { usePlan, useSetMemberSessionMutation } from "@wayfin/api";
import { Link, useRouter } from "@/i18n/navigation";
import { ButtonLink } from "../links";
import { useAuth } from "../Providers";

const initials = (name: string) => name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();

type Item = { href: string; label: string; secondary?: string; locale?: Locale };

export const Profile = () => {
  const t = useTranslations();
  const { user, client, ready } = useAuth();
  const router = useRouter();
  const plan = usePlan();
  const [setSession, { isLoading: signingOut }] = useSetMemberSessionMutation();
  const [signOutFailed, setSignOutFailed] = useState(false);
  const signOut = async () => {
    setSignOutFailed(false);
    const res = await setSession(Plan.enum.free);
    if ("error" in res) return setSignOutFailed(true);
    await client.signOut();
    router.push("/");
  };
  const other = useLocale() === Locale.Ar ? Locale.En : Locale.Ar;
  const name = user?.displayName ?? user?.email ?? t("profile.guest");

  const groups: { title: string; items: Item[] }[] = [
    { title: t("profile.account"), items: [{ href: "/membership", label: t("profile.membership"), secondary: t(`membership.${plan}`) }] },
    { title: t("profile.preferences"), items: [{ href: "/profile", label: t("profile.language"), secondary: t("nav.language"), locale: other }] },
    { title: t("profile.legal"), items: [{ href: `/info/${PageSlug.Privacy}`, label: t("profile.privacy") }, { href: `/info/${PageSlug.Terms}`, label: t("profile.terms") }] },
    { title: t("profile.info"), items: [{ href: `/info/${PageSlug.About}`, label: t("profile.about") }, { href: `/info/${PageSlug.Faq}`, label: t("profile.faq") }] },
  ];

  return (
    <Stack spacing={3} sx={{ maxWidth: 640 }}>
      <Stack direction="row" sx={{ alignItems: "center", gap: 2 }}>
        <Avatar sx={{ bgcolor: "secondary.light", color: "primary.main", width: 56, height: 56, fontWeight: 700 }}>{initials(name)}</Avatar>
        <Box>
          <Typography variant="h1" sx={{ fontSize: 24 }}>{name}</Typography>
          {user?.email && <Typography variant="body2" color="text.secondary"><bdi>{user.email}</bdi></Typography>}
        </Box>
      </Stack>
      {groups.map((g) => (
        <Paper key={g.title} variant="outlined">
          <List subheader={<ListSubheader sx={{ bgcolor: "transparent" }}>{g.title}</ListSubheader>} disablePadding>
            {g.items.map((i, idx) => (
              <Box component="li" key={i.label} sx={{ listStyle: "none" }}>
                {idx > 0 && <Divider />}
                <ListItemButton component={Link} href={i.href} locale={i.locale}>
                  <ListItemText primary={i.label} secondary={i.secondary} />
                </ListItemButton>
              </Box>
            ))}
          </List>
        </Paper>
      ))}
      {signOutFailed && <Alert severity="error">{t("common.error")}</Alert>}
      {ready && (user && !user.isAnonymous ? (
        <Button color="error" variant="outlined" onClick={() => void signOut()} disabled={signingOut}>{t("profile.signOut")}</Button>
      ) : (
        <ButtonLink href="/welcome?next=/profile" variant="contained">{t("profile.signIn")}</ButtonLink>
      ))}
    </Stack>
  );
};
