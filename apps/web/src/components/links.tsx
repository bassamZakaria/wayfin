"use client";

import { Box, Button, Card, CardActionArea, Link as MuiLink, type BoxProps, type ButtonProps, type CardActionAreaProps, type LinkProps } from "@mui/material";
import type { Locale } from "@wayfin/types";
import { Link } from "@/i18n/navigation";
import { trackEvent, type Tracked } from "@/lib/analytics";

type Href = { href: string; locale?: Locale };

export const ButtonLink = ({ href, locale, ...props }: Omit<ButtonProps, "href"> & Href) => (
  <Button component={Link} href={href} locale={locale} {...props} />
);

export const TextLink = ({ href, locale, ...props }: Omit<LinkProps, "href"> & Href) => (
  <MuiLink component={Link} href={href} locale={locale} {...props} />
);

const onTrack = (t?: Tracked) => (t ? () => trackEvent(t.event, { id: t.id }) : undefined);

export const BoxLink = ({ href, track, ...props }: Omit<BoxProps<"a">, "href"> & Href & { track?: Tracked }) => <Box component={Link} href={href} onClick={onTrack(track)} {...props} />;

export const CardLink = ({ href, children, sx, track, ...props }: Omit<CardActionAreaProps, "href"> & Href & { track?: Tracked }) => (
  <Card sx={{ height: "100%" }}>
    <CardActionArea component={Link} href={href} onClick={onTrack(track)} sx={{ height: "100%", alignItems: "stretch", display: "flex", flexDirection: "column", ...sx }} {...props}>
      {children}
    </CardActionArea>
  </Card>
);
