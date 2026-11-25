import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const config: NextConfig = {
  transpilePackages: ["@wayfin/api", "@wayfin/auth", "@wayfin/backend", "@wayfin/core", "@wayfin/i18n", "@wayfin/seed", "@wayfin/types", "@wayfin/ui"],
  images: { remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }, { protocol: "https", hostname: "fastly.picsum.photos" }] },
  async headers() {
    return process.env.WAYFIN_NOINDEX === "0" ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
};

export default withNextIntl(config);
