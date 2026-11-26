"use client";

import { Box, Chip, Rating, Stack, Typography } from "@mui/material";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { staySaving } from "@wayfin/core";
import type { StayOffer } from "@wayfin/types";
import { colors } from "@wayfin/ui";
import { CardLink } from "../links";
import { TicketStub } from "../TicketStub";

export const RefundChip = ({ refundable }: { refundable: boolean }) => {
  const t = useTranslations("price");
  return <Chip size="small" label={refundable ? t("refundable") : t("nonRefundable")} sx={{ bgcolor: refundable ? colors.successSoft : colors.dangerSoft, color: refundable ? colors.successInk : colors.dangerInk, fontWeight: 500, alignSelf: "flex-start" }} />;
};

export const StayCard = ({ offer, href, member }: { offer: StayOffer; href: string; member: boolean }) => {
  const t = useTranslations();
  const saving = staySaving(offer.best);
  return (
    <Box component="article" aria-label={offer.hotel.name}>
      <CardLink href={href}>
        <Box sx={{ position: "relative", height: { xs: 150, sm: 180 }, width: "100%" }}>
          <Image src={offer.hotel.images[0] ?? ""} alt="" fill sizes="(min-width: 900px) 50vw, 100vw" style={{ objectFit: "cover" }} />
          {saving > 0 && (
            <Chip size="small" color="secondary" label={t("price.membersSave", { percent: saving })} sx={{ position: "absolute", top: 10, insetInlineStart: 10 }} />
          )}
        </Box>
        <Stack direction="row" sx={{ width: "100%", flex: 1 }}>
          <Stack sx={{ flex: 1, p: 1.5, gap: 0.5, minWidth: 0 }}>
            <Typography component="h2" sx={{ fontWeight: 600, fontSize: 16 }}>{offer.hotel.name}</Typography>
            <Rating value={offer.hotel.stars} readOnly size="small" aria-label={t("hotel.stars", { count: offer.hotel.stars })} />
            <Typography variant="caption" color="text.secondary"><bdi>{offer.best.roomName}</bdi></Typography>
            <RefundChip refundable={offer.best.refundable} />
          </Stack>
          <TicketStub publicTotal={offer.best.publicTotal} memberTotal={offer.best.memberTotal} member={member} />
        </Stack>
      </CardLink>
    </Box>
  );
};
