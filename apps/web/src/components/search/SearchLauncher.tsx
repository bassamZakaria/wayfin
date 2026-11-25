"use client";

import { ButtonBase, Typography } from "@mui/material";
import { Search } from "@mui/icons-material";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { SearchWizard } from "./SearchWizard";

export const SearchLauncher = ({ label }: { label?: string }) => {
  const t = useTranslations("home");
  const [open, setOpen] = useState(false);
  return (
    <>
      <ButtonBase
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        sx={{ width: "100%", justifyContent: "flex-start", gap: 1.25, bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: 999, px: 2, py: 1.5, boxShadow: "0 2px 10px rgba(59,18,68,.08)" }}
      >
        <Search color="primary" />
        <Typography color="text.secondary">{label ?? t("searchPlaceholder")}</Typography>
      </ButtonBase>
      <SearchWizard open={open} onClose={() => setOpen(false)} />
    </>
  );
};
