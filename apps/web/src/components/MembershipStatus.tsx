"use client";

import { Alert, Button, Paper, Stack, Typography } from "@mui/material";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { MEMBER_SESSION_KEY, usePlan, useSetMemberSessionMutation } from "@wayfin/api";
import { Plan } from "@wayfin/types";
import { PlanPicker, useResetOnUnmount } from "./Paywall";
import { ButtonLink } from "./links";
import { useAuth } from "./Providers";

export const MembershipStatus = () => {
  const t = useTranslations();
  const plan = usePlan();
  const { user, ready } = useAuth();
  const signedIn = !!user && !user.isAnonymous;
  const [setSession, { isLoading, isError, reset }] = useSetMemberSessionMutation({ fixedCacheKey: MEMBER_SESSION_KEY });
  useResetOnUnmount(reset);
  const [done, setDone] = useState<string | null>(null);
  const cancel = async () => {
    setDone(null);
    const res = await setSession(Plan.enum.free);
    if ("error" in res) return;
    setDone(t("membership.cancelled"));
  };
  return (
    <Stack spacing={2} sx={{ maxWidth: 520 }}>
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography sx={{ fontWeight: 600 }}>{t("membership.current", { plan: t(`membership.${plan}`) })}</Typography>
      </Paper>
      <div aria-live="polite">{done && <Alert severity="success">{done}</Alert>}{isError && plan !== Plan.enum.free && <Alert severity="error">{t("common.error")}</Alert>}</div>
      {!ready ? null : !signedIn ? (
        <ButtonLink href="/welcome?next=/membership" variant="contained">{t("profile.signIn")}</ButtonLink>
      ) : plan === Plan.enum.free ? (
        <PlanPicker onSubscribed={() => setDone(t("paywall.subscribed"))} />
      ) : (
        <Button variant="outlined" color="error" onClick={cancel} disabled={isLoading}>{t("membership.cancel")}</Button>
      )}
    </Stack>
  );
};
