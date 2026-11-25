"use client";

import type { SvgIconComponent } from "@mui/icons-material";
import { useTheme } from "@mui/material";

export const DirIcon = ({ icon: Icon, fontSize }: { icon: SvgIconComponent; fontSize?: "small" | "medium" | "large" | "inherit" }) => {
  const theme = useTheme();
  return <Icon fontSize={fontSize} data-flipped={theme.direction === "rtl"} sx={{ transform: theme.direction === "rtl" ? "scaleX(-1)" : undefined }} />;
};
