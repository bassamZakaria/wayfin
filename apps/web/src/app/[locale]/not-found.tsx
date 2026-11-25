import { Stack, Typography } from "@mui/material";
import { getTranslations } from "next-intl/server";
import { Finn } from "@/components/Finn";
import { ButtonLink } from "@/components/links";

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <Stack sx={{ alignItems: "center", textAlign: "center", gap: 2, py: 8 }}>
      <Finn size={110} sleepy />
      <Typography variant="h1" sx={{ fontSize: 26 }}>{t("notFound")}</Typography>
      <ButtonLink href="/" variant="contained">{t("home")}</ButtonLink>
    </Stack>
  );
}
