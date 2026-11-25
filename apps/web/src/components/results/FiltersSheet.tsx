"use client";

import { Box, Button, Chip, Drawer, MenuItem, Slider, Stack, TextField, Typography, useMediaQuery, useTheme } from "@mui/material";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type { Filters, SortKey } from "@wayfin/types";
import { useMoney } from "../Money";

const DEFAULTS: Filters = { sort: "stars-desc", refund: [], stars: [], text: undefined, priceMin: undefined, priceMax: undefined, visaReady: undefined };
const STAR_OPTIONS = [5, 4, 3, 2, 1];
const SORT_LABELS: Record<SortKey, string> = { "stars-desc": "sortStars", "price-asc": "sortPriceAsc", "price-desc": "sortPriceDesc", "saving-desc": "sortSaving" };
const REFUND_OPTIONS = [{ value: "refundable", key: "refundable" }, { value: "non-refundable", key: "nonRefundable" }] as const;

type Props = { open: boolean; filters: Filters; bounds: { min: number; max: number } | null; onApply: (f: Filters) => void; onClose: () => void };

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export const FiltersSheet = ({ open, filters, bounds, onApply, onClose }: Props) => {
  const t = useTranslations("filters");
  const money = useMoney();
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down("md"));
  const [draft, setDraft] = useState<Filters>(filters);
  useEffect(() => { if (open) setDraft(filters); }, [open, filters]);

  return (
    <Drawer anchor={phone ? "bottom" : "right"} open={open} onClose={onClose} slotProps={{ paper: { sx: { width: { md: 420 }, borderStartStartRadius: { xs: 22, md: 0 }, borderStartEndRadius: { xs: 22, md: 0 }, maxHeight: { xs: "92vh", md: "100%" } }, "aria-label": t("title") } }}>
      <Stack sx={{ p: 2.5, gap: 2.5 }}>
        <Typography variant="h2" component="h2">{t("title")}</Typography>
        <TextField label={t("name")} value={draft.text ?? ""} onChange={(e) => setDraft({ ...draft, text: e.target.value || undefined })} />
        <TextField select label={t("sort")} value={draft.sort} onChange={(e) => setDraft({ ...draft, sort: e.target.value as SortKey })}>
          {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => <MenuItem key={k} value={k}>{t(SORT_LABELS[k])}</MenuItem>)}
        </TextField>
        <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
          <Typography component="legend" sx={{ fontWeight: 600, mb: 1 }}>{t("refund")}</Typography>
          <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
            {REFUND_OPTIONS.map((o) => {
              const on = draft.refund.includes(o.value);
              return <Chip key={o.value} label={t(o.key)} color={on ? "primary" : "default"} variant={on ? "filled" : "outlined"} onClick={() => setDraft({ ...draft, refund: toggle(draft.refund, o.value) })} aria-pressed={on} component="button" />;
            })}
          </Stack>
        </Box>
        <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
          <Typography component="legend" sx={{ fontWeight: 600, mb: 1 }}>{t("rating")}</Typography>
          <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
            {STAR_OPTIONS.map((s) => {
              const on = draft.stars.includes(s);
              return <Chip key={s} label={t("stars", { count: s })} color={on ? "primary" : "default"} variant={on ? "filled" : "outlined"} onClick={() => setDraft({ ...draft, stars: toggle(draft.stars, s) })} aria-pressed={on} component="button" />;
            })}
          </Stack>
        </Box>
        {bounds && bounds.max > bounds.min && (
          <Box>
            <Typography id="price-label" sx={{ fontWeight: 600 }}>{t("price")}</Typography>
            <Box sx={{ px: 1.5 }}>
              <Slider
                aria-labelledby="price-label"
                min={bounds.min}
                max={bounds.max}
                value={[draft.priceMin ?? bounds.min, draft.priceMax ?? bounds.max]}
                onChange={(_e, v) => { const [lo, hi] = v as number[]; setDraft({ ...draft, priceMin: lo, priceMax: hi }); }}
                valueLabelDisplay="auto"
                valueLabelFormat={(v) => money(v)}
                getAriaValueText={(v) => money(v)}
              />
            </Box>
            <Stack direction="row" sx={{ justifyContent: "space-between" }}>
              <Typography variant="caption"><bdi>{money(draft.priceMin ?? bounds.min)}</bdi></Typography>
              <Typography variant="caption"><bdi>{money(draft.priceMax ?? bounds.max)}</bdi></Typography>
            </Stack>
          </Box>
        )}
        <Stack direction="row" sx={{ justifyContent: "space-between", pt: 1 }}>
          <Button onClick={() => setDraft({ ...DEFAULTS, visaReady: filters.visaReady })}>{t("clear")}</Button>
          <Button variant="contained" size="large" onClick={() => { onApply(draft); onClose(); }}>{t("show")}</Button>
        </Stack>
      </Stack>
    </Drawer>
  );
};
