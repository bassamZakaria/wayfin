import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Providers } from "@/components/Providers";
import { Nav } from "@/components/Nav";
import { Finn } from "@/components/Finn";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Wayfin — member hotel prices", template: "%s · Wayfin" },
  description: "Member-only hotel prices in Istanbul, Dubai, London, Paris and more, with real human support on WhatsApp.",
};
export const viewport: Viewport = { themeColor: "#0E6B78", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>
          <header className="mx-auto hidden max-w-5xl items-center justify-between px-6 py-4 md:flex">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold text-brand-dark"><Finn size={36} /> Wayfin</Link>
            <Nav />
          </header>
          <main id="main" className="mx-auto max-w-5xl px-4 pb-28 pt-4 md:px-6">{children}</main>
          <div className="md:hidden"><Nav /></div>
        </Providers>
      </body>
    </html>
  );
}
