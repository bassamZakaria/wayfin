import { getTranslations, setRequestLocale } from "next-intl/server";
import { Profile } from "@/components/account/Profile";
import { asLocale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const t = await getTranslations({ locale: asLocale((await params).locale), namespace: "profile" });
  return { title: t("title"), robots: { index: false } };
};

export default async function ProfilePage({ params }: Props) {
  setRequestLocale(asLocale((await params).locale));
  return <Profile />;
}
