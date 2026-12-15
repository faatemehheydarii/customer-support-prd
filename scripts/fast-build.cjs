// Liara stops a build at 5 minutes, and ours runs close to it (Dec 15). Types are checked before every merge
// (npm run typecheck, in tests and in review), so the build itself skips that step. Liara rewrites
// next.config before `npm run build`; this runs after that and adds the switch to whichever file it left.
const fs = require("fs");
for (const f of ["next.config.js", "next.config.mjs", "next.config.ts", "next.config.cjs"]) {
  if (!fs.existsSync(f)) continue;
  const s = fs.readFileSync(f, "utf8");
  if (s.includes("ignoreBuildErrors")) continue;
  const out = s.replace(/(["']?output["']?\s*:)/, "typescript: { ignoreBuildErrors: true }, $1");
  if (out !== s) { fs.writeFileSync(f, out); console.log(`fast-build: ${f} skips the type check`); }
}
