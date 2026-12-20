// Safe to import from client AND server components (contains no secrets).

const CLD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+)$/;

/**
 * Serve Cloudinary images resized + in the best format (WebP/AVIF) for the visitor.
 * Non-Cloudinary URLs and local files are returned unchanged.
 */
export function optimizeImage(url: string, width = 800): string {
  const m = CLD.exec(url);
  return m ? `${m[1]}f_auto,q_auto,c_limit,w_${width}/${m[2]}` : url;
}

/** Same image at several widths, for <img srcSet>. Non-Cloudinary URLs give undefined (browser uses src). */
export function imageSrcSet(url: string, widths: number[] = [300, 450, 600]): string | undefined {
  if (!CLD.test(url)) return undefined;
  return widths.map((w) => `${optimizeImage(url, w)} ${w}w`).join(", ");
}

const LOCAL_IMG = /^\/products\/[A-Za-z0-9._-]+\.(jpe?g|png|webp|avif|gif)$/i;

/**
 * Server-side check for an image reference saved from the admin forms:
 * a local file (/products/x.jpg) or an https URL. Optionally restricted with
 * IMAGE_HOSTS="res.cloudinary.com,other.host" in .env.
 */
export function isImageRef(v: string): boolean {
  if (LOCAL_IMG.test(v)) return true;
  if (v.length > 500) return false;
  try {
    const u = new URL(v);
    if (u.protocol !== "https:" || u.username || u.password) return false;
    const hosts = (process.env.IMAGE_HOSTS ?? "").split(",").map((h) => h.trim()).filter(Boolean);
    return hosts.length === 0 || hosts.includes(u.hostname);
  } catch {
    return false;
  }
}
