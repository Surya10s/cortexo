import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE, verifyToken } from "@/lib/session";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { cloudinaryConfigured, uploadImage } from "@/lib/cloudinary";
import { tooLarge } from "@/lib/api";
import { logError } from "@/lib/logger";

export const runtime = "nodejs";

const MAX_BYTES = 4 * 1024 * 1024; // the admin form shrinks big photos first; this is the hard limit
const FOLDERS = new Set(["products", "categories", "banners"]);

/** Identify the real file type from its first bytes (the browser-supplied type is not trusted). */
function sniff(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return "image/gif";
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && /^(avif|avis)$/.test(ascii(8, 12))) return "image/avif";
  return null;
}

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  // Admin only. (SameSite=Strict cookie also blocks cross-site requests.)
  if (!(await verifyToken((await cookies()).get(COOKIE)?.value))) return fail("Not signed in", 401);
  if (!cloudinaryConfigured()) return fail("Cloudinary is not configured. Add CLOUDINARY_URL to .env and restart the server.", 503);
  if (!(await rateLimit(`upload:${clientIp(req.headers)}`, 60, 10 * 60 * 1000))) return fail("Too many uploads. Try again in a few minutes.", 429);

  if (tooLarge(req, MAX_BYTES + 200_000)) return fail("Image is too large (max 4 MB)", 413);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") return fail("No file received", 400);
  if (file.size === 0) return fail("The file is empty", 400);
  if (file.size > MAX_BYTES) return fail("Image is too large (max 4 MB)", 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniff(bytes);
  if (!mime) return fail("Only JPG, PNG, WebP, GIF or AVIF images are allowed", 415);

  const folderRaw = String(form?.get("folder") ?? "products");
  const folder = FOLDERS.has(folderRaw) ? folderRaw : "products";

  try {
    return NextResponse.json(await uploadImage(bytes, mime, folder));
  } catch (e) {
    logError("upload.failed", e);
    return fail("Upload failed. Please try again.", 502);
  }
}
