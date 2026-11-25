"use client";

import { Box, Button, Card, CardActionArea, Link as MuiLink, type BoxProps, type ButtonProps, type CardActionAreaProps, type LinkProps } from "@mui/material";
import type { Locale } from "@wayfin/types";
import { Link } from "@/i18n/navigation";

type Href = { href: string; locale?: Locale };

export const ButtonLink = ({ href, locale, ...props }: Omit<ButtonProps, "href"> & Href) => (
  <Button component={Link} href={href} locale={locale} {...props} />
);

export const TextLink = ({ href, locale, ...props }: Omit<LinkProps, "href"> & Href) => (
  <MuiLink component={Link} href={href} locale={locale} {...props} />
);

export const BoxLink = ({ href, ...props }: Omit<BoxProps<"a">, "href"> & Href) => <Box component={Link} href={href} {...props} />;

export const CardLink = ({ href, children, sx, ...props }: Omit<CardActionAreaProps, "href"> & Href) => (
  <Card sx={{ height: "100%" }}>
    <CardActionArea component={Link} href={href} sx={{ height: "100%", alignItems: "stretch", display: "flex", flexDirection: "column", ...sx }} {...props}>
      {children}
    </CardActionArea>
  </Card>
);
