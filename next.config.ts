import type { NextConfig } from "next";
import { COMPATIBILITY_SLUG, HOPE_KEY, LITHIUM_SLUG, RUNTIME_SLUG, productPath } from "./lib/public-paths";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/product/hope-5-5l-a1", destination: productPath(HOPE_KEY), permanent: true },
      { source: "/shop/lithium-battery", destination: `/shop/${encodeURIComponent(LITHIUM_SLUG)}`, permanent: true },
      { source: "/blog/home-backup-battery-runtime", destination: `/blog/${encodeURIComponent(RUNTIME_SLUG)}`, permanent: true },
      { source: "/blog/growatt-hope-inverter-compatibility", destination: `/blog/${encodeURIComponent(COMPATIBILITY_SLUG)}`, permanent: true },
    ];
  },
};

export default nextConfig;
