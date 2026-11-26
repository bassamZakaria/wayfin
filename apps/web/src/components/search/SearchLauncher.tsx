"use client";

import { colors, radius } from "@wayfin/ui";
import { ButtonBase, Typography } from "@mui/material";
import { Search } from "@mui/icons-material";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AnalyticsEvent, trackEvent } from "@/lib/analytics";
import { SearchWizard } from "./SearchWizard";

export const SearchLauncher = ({ label }: { label?: string }) => {
  const t = useTranslations("home");
  const [open, setOpen] = useState(false);
  return (
    <>
      <ButtonBase
        onClick={() => { trackEvent(AnalyticsEvent.SearchOpened); setOpen(true); }}
        aria-haspopup="dialog"
        sx={{ width: "100%", justifyContent: "flex-start", gap: 1.25, bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: `${radius.pill}px`, px: 2, py: 1.5, boxShadow: `0 2px 10px ${colors.brand}14` }}
      >
        <Search color="primary" />
        <Typography color="text.secondary">{label ?? t("searchPlaceholder")}</Typography>
      </ButtonBase>
      <SearchWizard open={open} onClose={() => setOpen(false)} />
    </>
  );
};
