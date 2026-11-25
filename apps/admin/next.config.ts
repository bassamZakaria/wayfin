import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@wayfin/api", "@wayfin/auth", "@wayfin/core", "@wayfin/seed", "@wayfin/types", "@wayfin/ui"],
  images: { remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }] },
};
export default config;
