/**
 * Moves every image that points at a file in /public (for example /products/ll-rainbow.jpg) to Cloudinary,
 * then saves the Cloudinary link in the database instead. Use it when photos show as broken on the live site
 * because the files in /public are not there.
 *
 *   Preview, changes nothing:   npx tsx scripts/images-to-cloudinary.ts
 *   Upload and update links:    npx tsx scripts/images-to-cloudinary.ts --apply
 *   (Works the same in PowerShell, cmd and bash. Avoid "npm run ... -- --apply" in PowerShell: it drops the "--".)
 *
 * Needs CLOUDINARY_URL (and DATABASE_URL for the database you want to fix) in .env.
 *
 * What it touches: product main images, product gallery images, category images and collection images,
 * and only those whose value starts with "/". Images that are already web links (Cloudinary or otherwise) are left alone.
 * Each file is uploaded once, even if several products use it.
 * Before changing anything it writes images-backup-<date>.json with every old value, so the change can be undone.
 */
import { readFile, writeFile, access } from "fs/promises";
import path from "path";
import { PrismaClient } from "@prisma/client";

const APPLY = process.argv.includes("--apply");
const prisma = new PrismaClient();

type Row = { table: "product" | "productImage" | "category" | "collection"; id: string; label: string; field: "image" | "url"; value: string };

const isLocal = (v: string | null | undefined): v is string => !!v && v.startsWith("/") && !v.startsWith("//");

const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif" };

async function exists(f: string) {
  try { await access(f); return true; } catch { return false; }
}

async function main() {
  const rows: Row[] = [];
  for (const p of await prisma.product.findMany({ select: { id: true, name: true, image: true } }))
    if (isLocal(p.image)) rows.push({ table: "product", id: p.id, label: p.name, field: "image", value: p.image });
  for (const g of await prisma.productImage.findMany({ select: { id: true, url: true, product: { select: { name: true } } } }))
    if (isLocal(g.url)) rows.push({ table: "productImage", id: g.id, label: `${g.product?.name ?? "?"} (gallery)`, field: "url", value: g.url });
  for (const c of await prisma.category.findMany({ select: { id: true, name: true, image: true } }))
    if (isLocal(c.image)) rows.push({ table: "category", id: c.id, label: `Category: ${c.name}`, field: "image", value: c.image });
  for (const c of await prisma.collection.findMany({ select: { id: true, name: true, image: true } }))
    if (isLocal(c.image)) rows.push({ table: "collection", id: c.id, label: `Collection: ${c.name}`, field: "image", value: c.image });

  if (rows.length === 0) {
    console.log("Nothing to do: no image in the database points at a local file.");
    return;
  }

  const files = [...new Set(rows.map((r) => r.value))];
  const missing: string[] = [];
  for (const f of files) if (!(await exists(path.join(process.cwd(), "public", f)))) missing.push(f);

  console.log(`${rows.length} image links use ${files.length} local files:\n`);
  for (const r of rows) console.log(`  ${missing.includes(r.value) ? "MISSING " : "        "}${r.value}   ← ${r.label}`);
  if (missing.length) console.log(`\n${missing.length} file(s) are not in your public folder, so they will be skipped. Re-upload those in the admin.`);

  if (!APPLY) {
    console.log("\nPreview only, nothing changed. Run  npx tsx scripts/images-to-cloudinary.ts --apply  to upload to Cloudinary and update the links.");
    return;
  }

  const { uploadImage, cloudinaryConfigured } = await import("../lib/cloudinary");
  if (!cloudinaryConfigured()) throw new Error("CLOUDINARY_URL is not set (or not valid) in .env. Nothing was changed.");

  const backup = `images-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  await writeFile(backup, JSON.stringify(rows, null, 2));
  console.log(`\nOld values saved to ${backup}\n`);

  const uploaded = new Map<string, string>();
  for (const f of files) {
    if (missing.includes(f)) continue;
    const ext = path.extname(f).toLowerCase();
    const mime = MIME[ext];
    if (!mime) { console.log(`  skip   ${f} (not an image type Cloudinary accepts here)`); continue; }
    const bytes = await readFile(path.join(process.cwd(), "public", f));
    const folder = f.split("/").filter(Boolean)[0] || "products";
    const { url } = await uploadImage(new Uint8Array(bytes), mime, folder);
    uploaded.set(f, url);
    console.log(`  up     ${f}  →  ${url}`);
  }

  let changed = 0;
  for (const r of rows) {
    const url = uploaded.get(r.value);
    if (!url) continue;
    if (r.table === "product") await prisma.product.update({ where: { id: r.id }, data: { image: url } });
    if (r.table === "productImage") await prisma.productImage.update({ where: { id: r.id }, data: { url } });
    if (r.table === "category") await prisma.category.update({ where: { id: r.id }, data: { image: url } });
    if (r.table === "collection") await prisma.collection.update({ where: { id: r.id }, data: { image: url } });
    changed++;
  }
  console.log(`\nDone: ${changed} image links now point at Cloudinary.`);
  console.log("The live site picks this up within an hour (page cache). To see it at once, save any product in the admin.");
}

main()
  .catch((e) => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
