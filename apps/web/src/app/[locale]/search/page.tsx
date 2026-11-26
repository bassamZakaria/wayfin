import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { Results } from "@/components/results/Results";
import { asLocale } from "@/i18n/routing";

export const generateMetadata = async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
  const t = await getTranslations({ locale: asLocale((await params).locale), namespace: "search" });
  return { title: t("search"), robots: { index: false } };
};

export default async function SearchPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(asLocale((await params).locale));
  const t = await getTranslations("results");
  return <Suspense fallback={<Loading label={t("loading")} height={400} />}><Results /></Suspense>;
}
