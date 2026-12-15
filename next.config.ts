import type { NextConfig } from "next";

// Liara replaces this file at deploy (it only sets standalone), so nothing else here may matter:
// no cacheComponents, no turbopack rules. Tailwind runs through postcss.config.mjs.
const nextConfig: NextConfig = {
  // Types are checked before merge (npm run typecheck); the Liara build has a 5-minute limit.
  typescript: { ignoreBuildErrors: true },
  output: "standalone",
};

export default nextConfig;
