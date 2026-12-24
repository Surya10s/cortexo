/**
 * The site's own photos. To add or change one, save it in public/banners under the exact name below and deploy again. No code to edit.
 *
 *   hero.jpg         Homepage, large picture.        2400 × 1800 px (4:3, landscape), child playing slightly right of centre
 *   hero-mobile.jpg  Homepage on phones (optional).  1200 × 1200 px (square). Without it, hero.jpg is cropped to its centre
 *   founder.jpg      Story section and info page.    1600 × 1600 px (square)
 *
 * JPG, under 1.5 MB each (the site makes the small versions itself). Get a parent's written permission for every child in a photo.
 * Until a photo exists, an illustration drawn for the shop is shown.
 */
const added = new Set((process.env.NEXT_PUBLIC_SITE_PHOTOS ?? "").split(",").filter(Boolean));
const photo = (file: string) => (added.has(file) ? `/banners/${file}` : null);

export const HERO_PHOTO = photo("hero.jpg");
export const HERO_PHOTO_MOBILE = photo("hero-mobile.jpg");
/** Describe what is really in your photo, for screen readers and Google. */
export const HERO_ALT = "A child playing with wooden toys";
export const FOUNDER_PHOTO = photo("founder.jpg");

export type SitePhoto = { src: string; alt: string };
/**
 * Homepage "From our families" gallery: real photos from customers (with their permission) of your toys in use.
 * Hidden until you add at least 3. Example: { src: "/banners/family-1.jpg", alt: "A child matching shapes on the wooden sorter" }
 */
export const COMMUNITY_PHOTOS: SitePhoto[] = [];

/** Address of the gift bundle collection. The homepage section and the menu link appear only while it is active and has a toy on sale. */
export const GIFT_COLLECTION = "gift-bundles";
