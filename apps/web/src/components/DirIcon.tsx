"use client";

import type { SvgIconComponent } from "@mui/icons-material";
import { useTheme, type SvgIconProps } from "@mui/material";
import { Direction } from "@/i18n/routing";

export const DirIcon = ({ icon: Icon, fontSize }: { icon: SvgIconComponent; fontSize?: SvgIconProps["fontSize"] }) => {
  const rtl = useTheme().direction === Direction.Rtl;
  return <Icon fontSize={fontSize} data-flipped={rtl} sx={{ transform: rtl ? "scaleX(-1)" : undefined }} />;
};
