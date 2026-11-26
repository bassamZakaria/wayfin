import { colors, radius } from "@wayfin/ui";
import { Box, Chip, Stack, Typography } from "@mui/material";
import Image from "next/image";
import type { DestinationView } from "@wayfin/types";
import { flagOf } from "@/lib/flag";
import { AnalyticsEvent } from "@/lib/analytics";
import { BoxLink } from "./links";

export const scrim = `linear-gradient(to top, ${colors.overlay}E0, ${colors.overlay}00 62%)`;

export const DestinationCard = ({ d, cta, height = 260, priority = false }: { d: DestinationView; cta: string; height?: number; priority?: boolean }) => (
  <BoxLink
    href={`/destinations/${d.id}`}
    track={{ event: AnalyticsEvent.DestinationClicked, id: d.id }}
    sx={{ position: "relative", display: "block", height, borderRadius: 5.5, overflow: "hidden", color: "common.white", textDecoration: "none", "&:focus-visible": { outlineOffset: 3 } }}
  >
    <Image src={d.imageUrl} alt="" fill sizes="(min-width: 900px) 33vw, 85vw" style={{ objectFit: "cover" }} priority={priority} />
    <Box sx={{ position: "absolute", inset: 0, background: scrim }} />
    <Stack sx={{ position: "absolute", insetInline: 16, bottom: 14, gap: 0.5 }}>
      <Chip size="small" label={<><span aria-hidden>{flagOf(d.countryCode)} </span>{d.country}</>} sx={{ alignSelf: "flex-start", bgcolor: "background.paper" }} />
      <Typography component="h3" sx={{ fontSize: 26, fontWeight: 600 }}>{d.city}</Typography>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="body2" sx={{ opacity: 0.9, maxWidth: "70%" }}>{d.blurb}</Typography>
        <Box component="span" sx={{ bgcolor: "common.white", color: "primary.main", borderRadius: `${radius.pill}px`, px: 1.75, py: 0.5, fontSize: 13, fontWeight: 600 }}>{cta}</Box>
      </Stack>
    </Stack>
  </BoxLink>
);
