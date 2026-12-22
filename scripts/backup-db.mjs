// Saves a full copy of the database to backups/ on this computer:  npm run db:backup
// Needs the free PostgreSQL command-line tools (pg_dump). The file holds customer names, addresses and phone numbers: keep it private.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";

if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/.exec(line);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}
const url = process.env.DIRECT_URL;
if (!url) { console.error("DIRECT_URL is not set (see .env.example)."); process.exit(1); }
const u = new URL(url);
mkdirSync("backups", { recursive: true });
const file = `backups/littel-leap-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}.dump`;
// The password goes through the environment, so it never shows up in the process list.
const r = spawnSync("pg_dump", ["--format=custom", "--no-owner", "--schema=public", `--file=${file}`, "-h", u.hostname, "-p", u.port || "5432", "-U", decodeURIComponent(u.username), "-d", u.pathname.slice(1)],
  { stdio: "inherit", env: { ...process.env, PGPASSWORD: decodeURIComponent(u.password) } });
if (r.error) { console.error("pg_dump was not found. Install the PostgreSQL command-line tools, then try again."); process.exit(1); }
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`Saved ${file} (${Math.round(statSync(file).size / 1024)} KB). Restore with: pg_restore --clean --if-exists --no-owner -d <database-url> ${file}`);
