import type { NextConfig } from "next";

// Keep this file small. Liara rewrites it at deploy (sets standalone),
// so Tailwind runs through postcss.config.mjs, not here.
const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
