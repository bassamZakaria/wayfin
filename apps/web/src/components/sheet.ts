import { useMediaQuery, useTheme, type PaperProps } from "@mui/material";
import { radius } from "@wayfin/ui";

export const usePhone = () => useMediaQuery(useTheme().breakpoints.down("md"));

export const bottomSheetPaper = (titleId: string, desktopWidth?: number): PaperProps => ({
  sx: { width: { md: desktopWidth }, borderStartStartRadius: { xs: radius.lg, md: 0 }, borderStartEndRadius: { xs: radius.lg, md: 0 }, maxHeight: { xs: "92vh", md: "100%" } },
  role: "dialog",
  "aria-modal": true,
  "aria-labelledby": titleId,
});
