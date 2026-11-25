import { getTranslations, setRequestLocale } from "next-intl/server";
import { Onboarding } from "@/components/onboarding/Onboarding";
import { asLocale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const t = await getTranslations({ locale: asLocale((await params).locale), namespace: "onboarding" });
  return { title: t("savings"), robots: { index: false } };
};

export default async function OnboardingPage({ params }: Props) {
  setRequestLocale(asLocale((await params).locale));
  return <Onboarding />;
}
