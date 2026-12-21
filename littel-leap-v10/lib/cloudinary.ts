// SERVER ONLY. Never import this from a "use client" file: it reads the Cloudinary API secret.
// Signed uploads using plain fetch + crypto, so no extra npm package is needed.
// Set in .env:  CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
import { createHash } from "crypto";
import { prisma } from "./prisma";

type Cfg = { cloud: string; key: string; secret: string };

function config(): Cfg | null {
  const raw = process.env.CLOUDINARY_URL?.trim().replace(/^["']|["']$/g, "");
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== "cloudinary:" || !u.hostname || !u.username || !u.password) return null;
    return { cloud: u.hostname, key: decodeURIComponent(u.username), secret: decodeURIComponent(u.password) };
  } catch {
    return null;
  }
}

export const cloudinaryConfigured = () => config() !== null;

function sign(params: Record<string, string | number>, secret: string) {
  const base = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(base + secret).digest("hex");
}

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" };

export type Uploaded = { url: string; publicId: string; width: number; height: number };

export async function uploadImage(bytes: Uint8Array, mime: string, folder: string): Promise<Uploaded> {
  const c = config();
  if (!c) throw new Error("Cloudinary is not configured. Add CLOUDINARY_URL to .env and restart.");

  const timestamp = Math.floor(Date.now() / 1000);
  // Everything in `signed` is covered by the signature, so it cannot be altered in transit.
  const signed = { allowed_formats: "jpg,png,webp,gif,avif", folder: `shop/${folder}`, timestamp };

  const form = new FormData();
  form.append("file", new Blob([bytes as unknown as BlobPart], { type: mime }), `upload.${EXT[mime] ?? "jpg"}`);
  form.append("api_key", c.key);
  form.append("signature", sign(signed, c.secret));
  for (const [k, v] of Object.entries(signed)) form.append(k, String(v));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${c.cloud}/image/upload`, { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    throw new Error(data?.error?.message ? `Cloudinary: ${data.error.message}` : `Cloudinary upload failed (${res.status})`);
  }
  return { url: data.secure_url, publicId: data.public_id, width: data.width, height: data.height };
}

/** https://res.cloudinary.com/<cloud>/image/upload/[transforms/]v123/folder/name.jpg -> folder/name */
export function publicIdFromUrl(url: string): string | null {
  const c = config();
  if (!c) return null;
  const m = new RegExp(`^https://res\\.cloudinary\\.com/${c.cloud}/image/upload/(?:.+/)?v\\d+/(.+?)(?:\\.[a-z0-9]+)?$`, "i").exec(url);
  return m ? decodeURIComponent(m[1]) : null;
}

async function destroy(publicId: string) {
  const c = config();
  if (!c) return;
  const timestamp = Math.floor(Date.now() / 1000);
  const form = new FormData();
  form.append("public_id", publicId);
  form.append("timestamp", String(timestamp));
  form.append("api_key", c.key);
  form.append("signature", sign({ public_id: publicId, timestamp }, c.secret));
  await fetch(`https://api.cloudinary.com/v1_1/${c.cloud}/image/destroy`, { method: "POST", body: form });
}

/**
 * Best-effort cleanup: deletes the given image URLs from Cloudinary, but only the ones that
 * belong to OUR cloud and that no product, gallery or category still uses (duplicated products
 * share image URLs). Never throws: a failed cleanup must not break saving.
 */
export async function deleteUnusedImages(urls: (string | null | undefined)[]) {
  if (!cloudinaryConfigured()) return;
  const unique = [...new Set(urls.filter((u): u is string => !!u))];
  await Promise.allSettled(
    unique.map(async (url) => {
      const publicId = publicIdFromUrl(url);
      if (!publicId) return;
      const [a, b, c] = await Promise.all([
        prisma.product.count({ where: { image: url } }),
        prisma.productImage.count({ where: { url } }),
        prisma.category.count({ where: { image: url } }),
      ]);
      if (a + b + c === 0) await destroy(publicId);
    })
  );
}
