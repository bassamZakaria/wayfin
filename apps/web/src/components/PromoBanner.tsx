import { Alert, Container } from "@mui/material";
import { getContent } from "@wayfin/backend";
import type { Locale } from "@wayfin/types";
import { TextLink } from "./links";

export const PromoBanner = async ({ locale }: { locale: Locale }) => {
  const promo = await getContent().getActivePromo(locale);
  if (!promo) return null;
  return (
    <Container maxWidth="lg" sx={{ pt: 1 }}>
      <Alert icon={false} severity="info" sx={{ bgcolor: "secondary.light", color: "primary.main", borderRadius: 3.5 }}>
        <TextLink href={promo.href} color="inherit" sx={{ fontWeight: 600 }}>{promo.text}</TextLink>
      </Alert>
    </Container>
  );
};
