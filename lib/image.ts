// Safe to import from client AND server components (contains no secrets).

const CLD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+)$/;

const LOCAL_IMG = /^\/(?:products|banners)\/[A-Za-z0-9._-]+\.(jpe?g|png|webp|avif|gif)$/i;
/** Widths Next's image optimiser accepts (its defaults: imageSizes + deviceSizes). Anything else is a 400. */
const NEXT_WIDTHS = [16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920];

/**
 * Serve Cloudinary images resized + in the best format (WebP/AVIF) for the visitor.
 * Photos in /public go through Next's own optimiser (/_next/image). Other URLs are returned unchanged.
 */
export function optimizeImage(url: string, width = 800): string {
  const m = CLD.exec(url);
  if (m) return `${m[1]}f_auto,q_auto,c_limit,w_${width}/${m[2]}`;
  if (LOCAL_IMG.test(url)) return `/_next/image?url=${encodeURIComponent(url)}&w=${NEXT_WIDTHS.find((w) => w >= width) ?? 1920}&q=75`;
  return url;
}

/** Same image at several widths, for <img srcSet>. URLs that cannot be resized give undefined (browser uses src). */
export function imageSrcSet(url: string, widths: number[] = [300, 450, 600]): string | undefined {
  if (LOCAL_IMG.test(url)) {
    const snapped = [...new Set(widths.map((w) => NEXT_WIDTHS.find((n) => n >= w) ?? 1920))];
    return snapped.map((w) => `${optimizeImage(url, w)} ${w}w`).join(", ");
  }
  if (!CLD.test(url)) return undefined;
  return widths.map((w) => `${optimizeImage(url, w)} ${w}w`).join(", ");
}

const PRODUCT_IMG = /^\/products\/[A-Za-z0-9._-]+\.(jpe?g|png|webp|avif|gif)$/i;

/**
 * Server-side check for an image reference saved from the admin forms:
 * a local file (/products/x.jpg) or an https URL. Optionally restricted with
 * IMAGE_HOSTS="res.cloudinary.com,other.host" in .env.
 */
export function isImageRef(v: string): boolean {
  if (PRODUCT_IMG.test(v)) return true;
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
