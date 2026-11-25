import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { Welcome } from "@/components/account/Welcome";
import { asLocale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const t = await getTranslations({ locale: asLocale((await params).locale), namespace: "welcome" });
  return { title: t("title"), robots: { index: false } };
};

export default async function WelcomePage({ params }: Props) {
  setRequestLocale(asLocale((await params).locale));
  return <Suspense><Welcome /></Suspense>;
}
