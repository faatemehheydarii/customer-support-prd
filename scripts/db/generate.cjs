// Regenerates src/generated/prisma (committed to Git) and the SQL snapshot check.
// Prisma generate does not need the schema-engine binary, but the CLI tries to download it;
// pointing PRISMA_SCHEMA_ENGINE_BINARY at a stub skips that download.
const { execSync } = require("node:child_process");
const { writeFileSync, chmodSync, mkdtempSync } = require("node:fs");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const stub = join(mkdtempSync(join(tmpdir(), "prisma-")), process.platform === "win32" ? "stub.cmd" : "stub");
writeFileSync(stub, process.platform === "win32" ? "@exit /b 1\r\n" : "#!/bin/sh\nexit 1\n");
chmodSync(stub, 0o755);
execSync("npx prisma generate", { stdio: "inherit", env: { ...process.env, PRISMA_SCHEMA_ENGINE_BINARY: stub } });
