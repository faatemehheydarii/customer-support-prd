import type { NextConfig } from "next";

// Liara replaces this file at deploy (it only sets standalone), so nothing else here may matter:
// no cacheComponents, no turbopack rules. Tailwind runs through postcss.config.mjs.
const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
