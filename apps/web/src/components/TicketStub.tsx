import { Box, Paper, Stack, Typography } from "@mui/material";
import { LockOutlined } from "@mui/icons-material";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { savingPercent } from "@wayfin/core";
import { colors } from "@wayfin/ui";
import { Money } from "./Money";

const NOTCH = 16;

type Props = { publicTotal: number; memberTotal?: number; member?: boolean; width?: number | string };

export const TicketStub = ({ publicTotal, memberTotal, member, width = 112 }: Props) => {
  const t = useTranslations("price");
  const price = memberTotal ?? (member ? publicTotal : undefined);
  const notch = { content: '""', position: "absolute", insetInlineStart: -NOTCH / 2 - 1, width: NOTCH, height: NOTCH, borderRadius: "50%", bgcolor: "background.default" };
  return (
    <Stack
      sx={{
        width, flex: "none", position: "relative", justifyContent: "center", alignItems: "center", textAlign: "center", p: 1.25, gap: 0.25,
        bgcolor: "secondary.light", borderInlineStart: `2px dashed ${colors.accent}55`,
        "&::before": { ...notch, top: -NOTCH / 2 }, "&::after": { ...notch, bottom: -NOTCH / 2 },
      }}
    >
      {price !== publicTotal && <Typography component="s" variant="caption" color="text.secondary"><Money cents={publicTotal} /></Typography>}
      {price === undefined ? (
        <Typography variant="body2" sx={{ fontWeight: 700, color: "secondary.main", display: "flex", alignItems: "center", gap: 0.5 }}>
          <LockOutlined sx={{ fontSize: 15 }} aria-hidden />{t("reveal")}
        </Typography>
      ) : (
        <>
          <Typography sx={{ fontSize: 20, fontWeight: 700, color: "primary.main", lineHeight: 1.1 }}><Money cents={price} /></Typography>
          {memberTotal !== undefined && <Box component="small" sx={{ fontSize: 11, color: "text.secondary" }}>{t("off", { percent: savingPercent(publicTotal, memberTotal) })}</Box>}
        </>
      )}
      <Box component="small" sx={{ fontSize: 10, color: "text.secondary" }}>{t("total")}</Box>
    </Stack>
  );
};

export const SavingsTicket = ({ children, ...stub }: Props & { children: ReactNode }) => (
  <Paper variant="outlined" sx={{ display: "flex", overflow: "hidden", borderRadius: 5.5 }}>
    <Stack sx={{ flex: 1, p: 2, gap: 0.5 }}>{children}</Stack>
    <TicketStub {...stub} />
  </Paper>
);
