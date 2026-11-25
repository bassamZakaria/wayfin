import { Typography } from "@mui/material";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TripsList } from "@/components/trips/TripsList";
import { asLocale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const t = await getTranslations({ locale: asLocale((await params).locale), namespace: "trips" });
  return { title: t("title"), robots: { index: false } };
};

export default async function TripsPage({ params }: Props) {
  setRequestLocale(asLocale((await params).locale));
  const t = await getTranslations("trips");
  return (
    <>
      <Typography variant="h1" sx={{ fontSize: 28, mb: 2 }}>{t("title")}</Typography>
      <TripsList />
    </>
  );
}
