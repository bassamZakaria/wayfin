"use client";

import { radius } from "@wayfin/ui";
import { Alert, Box, Button, Chip, IconButton, LinearProgress, Rating, Skeleton, Stack, TextField, Typography } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { useLocale, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { personaFor, travelPercentile } from "@wayfin/core";
import { sessionActions, useAppDispatch, useAppSelector, useOnboardingQuery } from "@wayfin/api";
import { AgeBand, CurrencyCode, HotelStyle, TravelFrequency, type Option } from "@wayfin/types";
import { useRouter } from "@/i18n/navigation";
import { asLocale } from "@/i18n/routing";
import { DirIcon } from "../DirIcon";
import { Finn, FinnSays } from "../Finn";
import { ButtonLink } from "../links";
import { useMoney } from "../Money";

enum Step { Hi, Nationality, Currency, Savings, Frequency, Age, Insight, Style, Reviews, Save }
const LAST = Step.Save;
const NATIONALITY_RESULTS = 12;

const Choices = <T extends string>({ options, onPick }: { options: Option<T>[]; onPick: (v: T) => void }) => (
  <Stack spacing={1.25}>
    {options.map((o) => (
      <Button key={o.value} variant="outlined" size="large" onClick={() => onPick(o.value)} sx={{ justifyContent: "flex-start", borderRadius: 3.5, py: 1.5, bgcolor: "background.paper" }}>
        {o.label}
      </Button>
    ))}
  </Stack>
);

export const Onboarding = () => {
  const t = useTranslations("onboarding");
  const tc = useTranslations("common");
  const locale = asLocale(useLocale());
  const money = useMoney();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const answers = useAppSelector((s) => s.session.quiz);
  const { data, isError, refetch } = useOnboardingQuery(locale);
  const [step, setStep] = useState(Step.Hi);
  const [country, setCountry] = useState("");
  const next = () => setStep((s) => Math.min(LAST, s + 1));
  const finish = (to: string) => { dispatch(sessionActions.finishOnboarding()); router.push(to); };

  if (isError) return <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>{tc("retry")}</Button>}>{tc("error")}</Alert>;
  if (!data) return <Skeleton variant="rounded" height={420} />;

  const persona = personaFor(answers);
  const max = Math.max(...data.savingsByStay.map((s) => s.amountCents));
  const currencyLabel = data.currencies.find((c) => c.value === answers.currency)?.label;

  const screens: Record<Step, { say: ReactNode; body?: ReactNode }> = {
    [Step.Hi]: { say: t("hi"), body: <Button variant="contained" size="large" onClick={next}>{t("ready")}</Button> },
    [Step.Nationality]: {
      say: t("nationality"),
      body: (
        <Stack spacing={1.5}>
          <TextField label={t("nationalityPlaceholder")} value={country} onChange={(e) => setCountry(e.target.value)} />
          <Choices
            options={data.nationalities.filter((n) => n.label.toLowerCase().includes(country.trim().toLowerCase())).slice(0, NATIONALITY_RESULTS)}
            onPick={(v) => { dispatch(sessionActions.answerQuiz({ nationality: v })); next(); }}
          />
        </Stack>
      ),
    },
    [Step.Currency]: { say: t("currency"), body: <Choices options={data.currencies} onPick={(v) => { dispatch(sessionActions.answerQuiz({ currency: CurrencyCode.parse(v) })); next(); }} /> },
    [Step.Savings]: {
      say: <>{currencyLabel && <>{t("currencyPicked", { currency: currencyLabel })} </>}{t("savings")}</>,
      body: (
        <Stack spacing={2}>
          <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1 }}>
            {data.savingsByStay.map((s) => (
              <Box component="li" key={s.label} sx={{ display: "grid", gridTemplateColumns: "120px 1fr auto", alignItems: "center", gap: 1 }}>
                <Typography variant="body2">{s.label}</Typography>
                <Box sx={{ height: 14, borderRadius: `${radius.pill}px`, bgcolor: "secondary.main", width: `${Math.max(6, Math.sqrt(s.amountCents / max) * 100)}%` }} />
                <Typography variant="body2" sx={{ fontWeight: 600 }}><bdi>{money(s.amountCents)}</bdi></Typography>
              </Box>
            ))}
          </Box>
          <Button variant="contained" size="large" onClick={next}>{t("soundsGood")}</Button>
        </Stack>
      ),
    },
    [Step.Frequency]: { say: t("frequency"), body: <Choices options={data.frequencies} onPick={(v) => { dispatch(sessionActions.answerQuiz({ frequency: TravelFrequency.parse(v) })); next(); }} /> },
    [Step.Age]: { say: t("age"), body: <Choices options={data.ages} onPick={(v) => { dispatch(sessionActions.answerQuiz({ age: AgeBand.parse(v) })); next(); }} /> },
    [Step.Insight]: {
      say: answers.frequency ? t("insight", { percent: travelPercentile(answers.frequency) }) : t("persona"),
      body: (
        <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
          <Typography color="text.secondary">{t("persona")}</Typography>
          {persona && <Chip color="secondary" label={data.personas[persona.id]} sx={{ fontSize: 18, py: 2.5, px: 1 }} />}
          <Button variant="contained" size="large" onClick={next}>{t("soundsGood")}</Button>
        </Stack>
      ),
    },
    [Step.Style]: { say: t("style"), body: <Choices options={data.styles} onPick={(v) => { dispatch(sessionActions.answerQuiz({ style: HotelStyle.parse(v) })); next(); }} /> },
    [Step.Reviews]: {
      say: t("reviews"),
      body: (
        <Stack spacing={1.5}>
          {data.reviews.map((r) => (
            <Box key={r.name} sx={{ bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: 3.5, p: 2 }}>
              <Rating value={r.stars} readOnly size="small" />
              <Typography>{r.text}</Typography>
              <Typography variant="caption" color="text.secondary">{r.name}</Typography>
            </Box>
          ))}
          <Button variant="contained" size="large" onClick={next}>{t("continue")}</Button>
        </Stack>
      ),
    },
    [Step.Save]: {
      say: t("save"),
      body: (
        <Stack spacing={1.5}>
          <Typography color="text.secondary">{t("saveBody")}</Typography>
          <ButtonLink href="/welcome?next=/" variant="contained" size="large" onClick={() => dispatch(sessionActions.finishOnboarding())}>{t("continue")}</ButtonLink>
          <Button size="large" onClick={() => finish("/")}>{t("later")}</Button>
        </Stack>
      ),
    },
  };

  const screen = screens[step];
  return (
    <Stack spacing={3} sx={{ maxWidth: 560, mx: "auto" }}>
      <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
        <IconButton onClick={() => setStep((s) => Math.max(Step.Hi, s - 1))} disabled={step === Step.Hi} aria-label={t("back")}><DirIcon icon={ArrowBack} /></IconButton>
        <LinearProgress variant="determinate" value={(step / LAST) * 100} sx={{ flex: 1, height: 8, borderRadius: `${radius.pill}px` }} aria-label={t("progress", { step: step + 1, total: LAST + 1 })} />
        <Button onClick={() => finish("/")}>{t("skip")}</Button>
      </Stack>
      {step === Step.Hi ? (
        <Stack sx={{ alignItems: "center", textAlign: "center", gap: 2 }}>
          <Finn size={120} />
          <Typography variant="h1" sx={{ fontSize: 26 }}>{screen.say}</Typography>
        </Stack>
      ) : (
        <FinnSays>{screen.say}</FinnSays>
      )}
      {screen.body}
    </Stack>
  );
};
