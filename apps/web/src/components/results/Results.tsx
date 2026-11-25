"use client";

import { Alert, Box, Button, Grid, Paper, Skeleton, Stack, Switch, Typography } from "@mui/material";
import { Tune } from "@mui/icons-material";
import { visuallyHidden } from "@mui/utils";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { applyStayFilters, formatIsoDate, nightsBetween, stayPriceBounds } from "@wayfin/core";
import { searchActions, useAppDispatch, useAppSelector, useDestinationViewsQuery, useSearchStaysQuery } from "@wayfin/api";
import { StaySearch } from "@wayfin/types";
import { asLocale } from "@/i18n/routing";
import { fromSearchParams, toHotelUrl } from "@/lib/searchParams";
import { SearchWizard } from "../search/SearchWizard";
import { FiltersSheet } from "./FiltersSheet";
import { StayCard } from "./StayCard";

const SKELETONS = 4;

export const Results = () => {
  const t = useTranslations();
  const locale = asLocale(useLocale());
  const dispatch = useAppDispatch();
  const params = useSearchParams();
  const parsed = fromSearchParams(params);
  const search = parsed ? StaySearch.safeParse({ ...parsed, locale }) : null;
  const q = search?.success ? search.data : null;
  const filters = useAppSelector((s) => s.search.filters);
  const plan = useAppSelector((s) => s.session.plan);
  const { data: destinations } = useDestinationViewsQuery(locale);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const { data, isLoading, isError, refetch, isFetching } = useSearchStaysQuery(q ?? skipToken);
  const key = q ? JSON.stringify(q) : "";

  const label = parsed?.label;
  useEffect(() => {
    if (!key) return;
    const s = StaySearch.parse(JSON.parse(key));
    dispatch(searchActions.setWhere({ id: s.destinationId, label: label ?? s.destinationId }));
    dispatch(searchActions.setDates({ checkIn: s.checkIn, checkOut: s.checkOut }));
    dispatch(searchActions.setTravellers(s.travellers));
  }, [dispatch, key, label]);

  const priced = useRef(`${key}|${plan}`);
  useEffect(() => {
    if (priced.current === `${key}|${plan}`) return;
    priced.current = `${key}|${plan}`;
    dispatch(searchActions.setFilters({ priceMin: undefined, priceMax: undefined }));
  }, [dispatch, key, plan]);

  const shown = useMemo(() => (data ? applyStayFilters(data, filters) : []), [data, filters]);
  const bounds = useMemo(() => (data ? stayPriceBounds(data) : null), [data]);

  if (!q) {
    return (
      <Stack sx={{ alignItems: "flex-start", gap: 2, py: 6 }}>
        <Typography variant="h1" sx={{ fontSize: 24 }}>{t("results.invalid")}</Typography>
        <Button variant="contained" onClick={() => setWizardOpen(true)}>{t("results.changeSearch")}</Button>
        <SearchWizard open={wizardOpen} onClose={() => setWizardOpen(false)} />
      </Stack>
    );
  }

  const fmt = (iso: string) => formatIsoDate(iso, locale, { month: "short", day: "numeric" });
  const place = destinations?.find((d) => d.id === q.destinationId)?.city ?? label ?? q.destinationId;
  const summary = `${t("search.range", { start: fmt(q.checkIn), end: fmt(q.checkOut), nights: nightsBetween(q.checkIn, q.checkOut) })} · ${t("search.partySummary", q.travellers)}`;

  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ borderRadius: 3.5, px: 2, py: 1, display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography component="h1" sx={{ fontWeight: 600, fontSize: 16 }}>{place}</Typography>
          <Typography variant="caption" color="text.secondary">{summary}</Typography>
        </Box>
        <Button onClick={() => setWizardOpen(true)} variant="text">{t("results.editSearch")}</Button>
        <Button onClick={() => setFiltersOpen(true)} startIcon={<Tune />} variant="outlined" disabled={!data}>{t("results.filters")}</Button>
      </Paper>

      <Paper variant="outlined" sx={{ bgcolor: "primary.contrastText", borderRadius: 3.5, px: 2, py: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
        <Box>
          <Typography id="visa-title" sx={{ fontWeight: 600, color: "primary.main" }}>{t("results.visaTitle")}</Typography>
          <Typography variant="body2" color="text.secondary">{t("results.visaBody")}</Typography>
        </Box>
        <Switch checked={!!filters.visaReady} onChange={(e) => dispatch(searchActions.setFilters({ visaReady: e.target.checked }))} slotProps={{ input: { "aria-labelledby": "visa-title", role: "switch" } }} />
      </Paper>

      {isError ? (
        <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()} disabled={isFetching}>{t("results.retry")}</Button>}>{t("results.error")}</Alert>
      ) : isLoading ? (
        <Grid container spacing={2} role="status">
          <Box component="span" sx={visuallyHidden}>{t("results.loading")}</Box>
          {Array.from({ length: SKELETONS }, (_, i) => <Grid key={i} size={{ xs: 12, md: 6 }}><Skeleton variant="rounded" height={280} sx={{ borderRadius: 5.5 }} /></Grid>)}
        </Grid>
      ) : (
        <>
          <Typography color="text.secondary" aria-live="polite">{t("results.count", { count: shown.length })}</Typography>
          {shown.length === 0 ? (
            <Stack sx={{ alignItems: "flex-start", gap: 1 }}>
              <Typography>{t("results.empty")}</Typography>
              <Button variant="outlined" onClick={() => dispatch(searchActions.clearFilters())}>{t("results.clearFilters")}</Button>
            </Stack>
          ) : (
            <Grid container spacing={2}>
              {shown.map((o) => <Grid key={o.hotel.id} size={{ xs: 12, md: 6 }}><StayCard offer={o} href={toHotelUrl(o.hotel.id, q)} /></Grid>)}
            </Grid>
          )}
        </>
      )}

      <FiltersSheet open={filtersOpen} filters={filters} bounds={bounds} onApply={(f) => dispatch(searchActions.setFilters(f))} onClose={() => setFiltersOpen(false)} />
      <SearchWizard open={wizardOpen} onClose={() => setWizardOpen(false)} />
    </Stack>
  );
};
