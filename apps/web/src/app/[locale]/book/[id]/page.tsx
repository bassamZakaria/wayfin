import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { getSupplier } from "@wayfin/backend";
import { Checkout } from "@/components/checkout/Checkout";
import { Loading } from "@/components/Loading";
import { asLocale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; id: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const t = await getTranslations({ locale: asLocale((await params).locale), namespace: "checkout" });
  return { title: t("title"), robots: { index: false } };
};

export default async function BookPage({ params }: Props) {
  const { locale: raw, id } = await params;
  const locale = asLocale(raw);
  setRequestLocale(locale);
  const hotel = await getSupplier().getHotel(id, locale);
  if (!hotel) notFound();
  const t = await getTranslations("common");
  return <Suspense fallback={<Loading label={t("loading")} height={320} />}><Checkout hotel={hotel} /></Suspense>;
}
