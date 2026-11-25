"use client";

import { Box, Stack, Typography } from "@mui/material";
import { LockOutlined } from "@mui/icons-material";
import { useTranslations } from "next-intl";
import { savingPercent } from "@wayfin/core";
import { colors } from "@wayfin/ui";
import { Money } from "./Money";

const NOTCH = 16;

export const TicketStub = ({ publicTotal, memberTotal, width = 112 }: { publicTotal: number; memberTotal?: number; width?: number | string }) => {
  const t = useTranslations("price");
  const locked = memberTotal === undefined;
  const notch = { content: '""', position: "absolute", insetInlineStart: -NOTCH / 2 - 1, width: NOTCH, height: NOTCH, borderRadius: "50%", bgcolor: "background.default" };
  return (
    <Stack
      sx={{
        width, flex: "none", position: "relative", justifyContent: "center", alignItems: "center", textAlign: "center", p: 1.25, gap: 0.25,
        bgcolor: "secondary.light", borderInlineStart: `2px dashed ${colors.accent}55`,
        "&::before": { ...notch, top: -NOTCH / 2 }, "&::after": { ...notch, bottom: -NOTCH / 2 },
      }}
    >
      <Typography component="s" variant="caption" color="text.secondary"><Money cents={publicTotal} /></Typography>
      {locked ? (
        <Typography variant="body2" sx={{ fontWeight: 700, color: "secondary.main", display: "flex", alignItems: "center", gap: 0.5 }}>
          <LockOutlined sx={{ fontSize: 15 }} aria-hidden />{t("reveal")}
        </Typography>
      ) : (
        <>
          <Typography sx={{ fontSize: 20, fontWeight: 700, color: "primary.main", lineHeight: 1.1 }}><Money cents={memberTotal} /></Typography>
          <Box component="small" sx={{ fontSize: 11, color: "text.secondary" }}>{t("off", { percent: savingPercent(publicTotal, memberTotal) })}</Box>
        </>
      )}
      <Box component="small" sx={{ fontSize: 10, color: "text.secondary" }}>{t("total")}</Box>
    </Stack>
  );
};
