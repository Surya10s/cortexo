// Vercel runs "vercel-build" instead of "build" when it exists.
// Production deploys apply pending database migrations first (uses DIRECT_URL), so new tables such as Refund
// exist before the new code goes live. Preview deploys never touch the database schema.
import { execSync } from "node:child_process";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });

run("prisma generate");
if (process.env.VERCEL_ENV === "production") {
  console.log("Production deploy: applying database migrations...");
  run("prisma migrate deploy");
} else {
  console.log(`Skipping migrations (VERCEL_ENV=${process.env.VERCEL_ENV ?? "unset"}).`);
}
run("next build");
