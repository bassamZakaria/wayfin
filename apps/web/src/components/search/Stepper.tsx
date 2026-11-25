"use client";

import { IconButton, Stack, Typography } from "@mui/material";
import { Add, Remove } from "@mui/icons-material";
import { useTranslations } from "next-intl";

type Props = { label: string; hint?: string; value: number; min: number; max: number; onChange: (n: number) => void };

export const Stepper = ({ label, hint, value, min, max, onChange }: Props) => {
  const t = useTranslations("search");
  return (
    <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", py: 1 }}>
      <div>
        <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
        {hint && <Typography variant="caption" color="text.secondary">{hint}</Typography>}
      </div>
      <Stack direction="row" sx={{ alignItems: "center", gap: 1.5 }}>
        <IconButton onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={t("decrease", { what: label })} sx={{ border: 1, borderColor: "divider" }} size="small"><Remove fontSize="small" /></IconButton>
        <Typography aria-live="polite" sx={{ minWidth: 20, textAlign: "center", fontWeight: 600 }}>{value}</Typography>
        <IconButton onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={t("increase", { what: label })} sx={{ border: 1, borderColor: "divider" }} size="small"><Add fontSize="small" /></IconButton>
      </Stack>
    </Stack>
  );
};
