"use client";

import { Autocomplete, Box, Button, Dialog, DialogContent, Drawer, IconButton, Stack, TextField, Typography, useMediaQuery, useTheme } from "@mui/material";
import { Close } from "@mui/icons-material";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { nightsBetween, localeTag } from "@wayfin/core";
import { searchActions, useAppDispatch, useAppSelector, useBackendPlacesQuery } from "@wayfin/api";
import type { Place } from "@wayfin/seed";
import { useRouter } from "@/i18n/navigation";
import { asLocale } from "@/i18n/routing";
import { useAuth } from "../Providers";
import { FinnSays } from "../Finn";
import { flagOf } from "@/lib/flag";
import { toSearchUrl } from "@/lib/searchParams";
import { Calendar } from "./Calendar";
import { Stepper } from "./Stepper";

export enum WizardStep { Where = 0, When = 1, Travellers = 2 }

const MAX_ADULTS = 9;
const MAX_CHILDREN = 6;
const MAX_ROOMS = 5;
const GUEST_MAX_ROOMS = 1;

type Props = { open: boolean; onClose: () => void; today?: string; initialStep?: WizardStep };

export const SearchWizard = ({ open, onClose, today = new Date().toISOString().slice(0, 10), initialStep = WizardStep.Where }: Props) => {
  const t = useTranslations("search");
  const locale = asLocale(useLocale());
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down("md"));
  const dispatch = useAppDispatch();
  const router = useRouter();
  const search = useAppSelector((s) => s.search);
  const { user } = useAuth();
  const [step, setStep] = useState(initialStep);
  const [text, setText] = useState("");
  const { data: places = [], isFetching } = useBackendPlacesQuery({ q: text, locale }, { skip: text.trim().length < 2 });
  const fmt = (iso: string) => new Intl.DateTimeFormat(localeTag(locale), { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const maxRooms = user && !user.isAnonymous ? MAX_ROOMS : GUEST_MAX_ROOMS;
  const { adults, children, rooms } = search.travellers;
  const hasRange = !!search.checkIn && !!search.checkOut;
  const bubble = [t("whereTitle"), t("whenTitle"), t("travellersTitle")][step];

  const runSearch = () => {
    if (!search.destinationId || !search.checkIn || !search.checkOut) return;
    onClose();
    router.push(toSearchUrl({ destinationId: search.destinationId, checkIn: search.checkIn, checkOut: search.checkOut, travellers: search.travellers }, search.destinationLabel));
  };

  const body = (
    <Stack sx={{ gap: 2, p: { xs: 2, md: 3 }, minHeight: { md: 520 } }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        <FinnSays>{bubble}</FinnSays>
        <IconButton onClick={onClose} aria-label={t("close")}><Close /></IconButton>
      </Stack>

      {step === WizardStep.Where ? (
        <Autocomplete<Place>
          options={places}
          loading={isFetching}
          filterOptions={(x) => x}
          getOptionLabel={(p) => p.label}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          noOptionsText={t("noPlaces")}
          onInputChange={(_e, v) => setText(v)}
          onChange={(_e, p) => {
            if (!p) return;
            dispatch(searchActions.setWhere({ id: p.destinationId, label: p.kind === "city" ? p.label : `${p.label}` }));
            setStep(WizardStep.When);
          }}
          renderOption={({ key, ...props }, p) => (
            <Box component="li" key={key} {...props} sx={{ gap: 1.5 }}>
              <span aria-hidden>{flagOf(p.countryCode)}</span>
              <span><Typography component="span" sx={{ display: "block", fontWeight: 600 }}>{p.label}</Typography><Typography component="span" variant="caption" color="text.secondary">{p.sublabel}</Typography></span>
            </Box>
          )}
          renderInput={(params) => <TextField {...params} autoFocus label={t("whereLabel")} placeholder={t("wherePlaceholder")} />}
        />
      ) : (
        <Button variant="outlined" onClick={() => setStep(WizardStep.Where)} sx={{ justifyContent: "flex-start", borderRadius: 3.5, py: 1.25 }}>
          <Stack sx={{ alignItems: "flex-start" }}><Typography variant="caption" color="text.secondary">{t("where")}</Typography>{search.destinationLabel ?? "—"}</Stack>
        </Button>
      )}

      {step === WizardStep.When && (
        <>
          <Calendar
            today={today}
            checkIn={search.checkIn}
            checkOut={search.checkOut}
            onChange={({ checkIn, checkOut }) => dispatch(searchActions.setDates({ checkIn, checkOut: checkOut ?? "" }))}
          />
          {hasRange && (
            <Typography color="primary" aria-live="polite">
              {t("range", { start: fmt(search.checkIn!), end: fmt(search.checkOut!), nights: nightsBetween(search.checkIn!, search.checkOut!) })}
            </Typography>
          )}
        </>
      )}
      {step === WizardStep.Travellers && (
        <Box>
          <Stepper label={t("adults")} hint={t("adultsHint")} value={adults} min={1} max={MAX_ADULTS} onChange={(n) => dispatch(searchActions.setTravellers({ ...search.travellers, adults: n }))} />
          <Stepper label={t("children")} hint={t("childrenHint")} value={children} min={0} max={MAX_CHILDREN} onChange={(n) => dispatch(searchActions.setTravellers({ ...search.travellers, children: n }))} />
          <Stepper label={t("rooms")} value={rooms} min={1} max={maxRooms} onChange={(n) => dispatch(searchActions.setTravellers({ ...search.travellers, rooms: n }))} />
          {maxRooms === GUEST_MAX_ROOMS && <Typography variant="caption" color="text.secondary">{t("moreRoomsNeedAccount")}</Typography>}
        </Box>
      )}
      {step > WizardStep.When && hasRange && (
        <Button variant="outlined" onClick={() => setStep(WizardStep.When)} sx={{ justifyContent: "flex-start", borderRadius: 3.5 }}>
          {t("range", { start: fmt(search.checkIn!), end: fmt(search.checkOut!), nights: nightsBetween(search.checkIn!, search.checkOut!) })}
        </Button>
      )}

      <Stack direction="row" sx={{ mt: "auto", justifyContent: "space-between", alignItems: "center" }}>
        <Button onClick={() => { dispatch(searchActions.clearSearch()); setStep(WizardStep.Where); }}>{t("clear")}</Button>
        {step === WizardStep.Travellers ? (
          <Button variant="contained" size="large" onClick={runSearch}>{t("search")}</Button>
        ) : (
          <Button variant="contained" size="large" disabled={step === WizardStep.Where ? !search.destinationId : !hasRange} onClick={() => setStep(step + 1)}>{t("next")}</Button>
        )}
      </Stack>
    </Stack>
  );

  return phone ? (
    <Drawer anchor="bottom" open={open} onClose={onClose} slotProps={{ paper: { sx: { borderStartStartRadius: 22, borderStartEndRadius: 22, maxHeight: "92vh" }, "aria-label": t("whereTitle") } }}>
      {body}
    </Drawer>
  ) : (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-label={t("whereTitle")}>
      <DialogContent sx={{ p: 0 }}>{body}</DialogContent>
    </Dialog>
  );
};
