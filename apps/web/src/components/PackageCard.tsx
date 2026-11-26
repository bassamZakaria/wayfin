import { Box, Chip, Stack, Typography } from "@mui/material";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { TravelPackage } from "@wayfin/types";
import { AnalyticsEvent } from "@/lib/analytics";
import { CardLink } from "./links";
import { TicketStub } from "./TicketStub";

export const PackageCard = async ({ p }: { p: TravelPackage }) => {
  const t = await getTranslations("packages");
  return (
    <CardLink href={`/packages/${p.id}`} track={{ event: AnalyticsEvent.DealClicked, id: p.id }}>
      <Box sx={{ position: "relative", height: 150, width: "100%" }}>
        <Image src={p.imageUrl} alt="" fill sizes="(min-width: 900px) 33vw, 100vw" style={{ objectFit: "cover" }} />
        <Chip label={t("nights", { nights: p.nights })} size="small" color="secondary" sx={{ position: "absolute", top: 10, insetInlineStart: 10 }} />
      </Box>
      <Stack direction="row" sx={{ flex: 1, width: "100%" }}>
        <Stack sx={{ flex: 1, p: 1.5, gap: 0.75 }}>
          <Typography component="h3" sx={{ fontWeight: 600, fontSize: 15 }}>{p.title}</Typography>
          <Typography variant="body2" color="text.secondary">{p.summary}</Typography>
          <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.5 }}>
            {p.extras.map((e) => <Chip key={e} label={t(`extra.${e}`)} size="small" variant="outlined" />)}
          </Stack>
        </Stack>
        <TicketStub publicTotal={p.publicTotal} memberTotal={p.priceTotal} width={108} />
      </Stack>
    </CardLink>
  );
};
