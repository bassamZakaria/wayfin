"use client";

import { Alert, Box, Button, Chip, Dialog, DialogContent, FormControlLabel, IconButton, Radio, RadioGroup, Skeleton, Stack, Typography } from "@mui/material";
import { Close } from "@mui/icons-material";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { annualSavingCents } from "@wayfin/core";
import { sessionActions, useAppDispatch, usePlansQuery, useSetMemberSessionMutation } from "@wayfin/api";
import { Plan } from "@wayfin/types";
import { asLocale } from "@/i18n/routing";
import { Finn } from "./Finn";
import { useMoney } from "./Money";

const MONTHS_IN_YEAR = 12;

export const PlanPicker = ({ onSubscribed }: { onSubscribed?: () => void }) => {
  const t = useTranslations("paywall");
  const tc = useTranslations("common");
  const locale = asLocale(useLocale());
  const money = useMoney();
  const dispatch = useAppDispatch();
  const { data: plans, isError, refetch } = usePlansQuery(locale);
  const [setSession, { isLoading, isError: failed }] = useSetMemberSessionMutation();
  const [plan, setPlan] = useState<Plan>(Plan.enum.annual);

  const subscribe = async () => {
    const res = await setSession(plan);
    if ("error" in res) return;
    dispatch(sessionActions.setPlan(plan));
    onSubscribed?.();
  };

  if (isError) return <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>{tc("retry")}</Button>}>{tc("error")}</Alert>;
  if (!plans) return <Skeleton variant="rounded" height={180} />;

  return (
    <Stack spacing={2}>
      <RadioGroup value={plan} onChange={(e) => setPlan(Plan.parse(e.target.value))} aria-label={t("title")}>
        {plans.map((p) => (
          <Box key={p.id} sx={{ border: 2, borderColor: plan === p.id ? "primary.main" : "divider", borderRadius: 3.5, px: 2, py: 1, mb: 1.5, position: "relative" }}>
            <FormControlLabel
              value={p.id}
              control={<Radio />}
              sx={{ width: "100%", m: 0 }}
              label={
                <Stack sx={{ py: 0.5 }}>
                  <Typography sx={{ fontWeight: 600 }}>{t(p.id === Plan.enum.annual ? "annual" : "monthly")} · <bdi>{money(p.priceCents)}</bdi></Typography>
                  {p.id === Plan.enum.annual && <Typography variant="caption" color="text.secondary">{t("onlyPerMonth", { amount: money(Math.round(p.priceCents / MONTHS_IN_YEAR)) })}</Typography>}
                  <Typography variant="caption" color="text.secondary">{p.perks.join(" · ")}</Typography>
                </Stack>
              }
            />
            {p.id === Plan.enum.annual && <Chip size="small" color="secondary" label={t("saveYearly", { amount: money(annualSavingCents()) })} sx={{ position: "absolute", top: -11, insetInlineEnd: 12 }} />}
          </Box>
        ))}
      </RadioGroup>
      {failed && <Alert severity="error">{tc("error")}</Alert>}
      <Button variant="contained" size="large" fullWidth onClick={subscribe} disabled={isLoading}>{t("subscribe")}</Button>
    </Stack>
  );
};

export const Paywall = ({ open, onClose, savingCents }: { open: boolean; onClose: () => void; savingCents?: number }) => {
  const t = useTranslations("paywall");
  const money = useMoney();
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="paywall-title">
      <DialogContent>
        <Stack spacing={2} sx={{ alignItems: "center", textAlign: "center" }}>
          <IconButton onClick={onClose} aria-label={t("close")} sx={{ alignSelf: "flex-end" }}><Close /></IconButton>
          <Finn size={72} />
          <Typography id="paywall-title" variant="h2">{t("title")}</Typography>
          {savingCents ? <Typography color="text.secondary">{t("save", { amount: money(savingCents) })}</Typography> : null}
          <Box sx={{ width: "100%", textAlign: "start" }}><PlanPicker onSubscribed={onClose} /></Box>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};
