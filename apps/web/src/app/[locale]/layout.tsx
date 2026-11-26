import type { Metadata, Viewport } from "next";
import { Funnel_Sans, Readex_Pro } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Box, Container } from "@mui/material";
import { colors } from "@wayfin/ui";
import { AppHeader } from "@/components/AppHeader";
import { Footer } from "@/components/Footer";
import { PromoBanner } from "@/components/PromoBanner";
import { Providers } from "@/components/Providers";
import { TabBar } from "@/components/TabBar";
import { ThemeRegistry } from "@/components/ThemeRegistry";
import { asLocale, dirOf, localeAlternates, routing } from "@/i18n/routing";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./global.css";

const latin = Funnel_Sans({ subsets: ["latin"], variable: "--font-latin", display: "swap" });
const arabic = Readex_Pro({ subsets: ["arabic"], variable: "--font-arabic", display: "swap" });

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const locale = asLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: t("title"), template: "%s · Wayfin" },
    description: t("description"),
    alternates: { languages: localeAlternates(``) },
  };
};

export const viewport: Viewport = { themeColor: colors.brand, width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children, params }: Props) {
  const { locale: raw } = await params;
  if (!hasLocale(routing.locales, raw)) notFound();
  const locale = asLocale(raw);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "nav" });
  return (
    <html lang={locale} dir={dirOf(locale)} className={`${latin.variable} ${arabic.variable}`}>
      <body>
        <NextIntlClientProvider>
          <ThemeRegistry direction={dirOf(locale)}>
            <Providers>
              <Box component="a" href="#main" className="skip-link">{t("skip")}</Box>
              <AppHeader />
              <PromoBanner locale={locale} />
              <Container component="main" id="main" maxWidth="lg" sx={{ flex: "1 0 auto", pt: 2, pb: { xs: 4, md: 6 } }}>{children}</Container>
              <Footer />
              <TabBar />
            </Providers>
          </ThemeRegistry>
        </NextIntlClientProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
