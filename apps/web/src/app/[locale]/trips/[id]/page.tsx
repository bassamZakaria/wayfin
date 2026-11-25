import { setRequestLocale } from "next-intl/server";
import { Voucher } from "@/components/trips/Voucher";
import { asLocale } from "@/i18n/routing";

export const metadata = { robots: { index: false } };

export default async function TripPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(asLocale(locale));
  return <Voucher id={id} />;
}
