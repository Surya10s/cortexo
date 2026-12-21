/**
 * Photos you add by hand. Put the files in /public/banners (or use full Cloudinary links) and list them below.
 * Only use photos you have the rights to, and get a parent's written permission for any photo of a child.
 */
export type HeroPhoto = { src: string; alt: string };

/**
 * Homepage hero: up to 3 photos of toys in use or children playing.
 * The first is the large rounded photo; the next two are the small ones beside it.
 * Any slot you leave empty shows one of your product photos instead, so the hero never looks empty.
 *
 * Example:
 * export const HERO_PHOTOS: HeroPhoto[] = [
 *   { src: "/banners/hero-1.jpg", alt: "A toddler stacking wooden rainbow arches on a rug" },
 *   { src: "/banners/hero-2.jpg", alt: "Small hands threading a wooden bead" },
 *   { src: "/banners/hero-3.jpg", alt: "Two children building a city from wooden blocks" },
 * ];
 */
export const HERO_PHOTOS: HeroPhoto[] = [];

/**
 * Homepage "From our families" gallery: real photos from customers (with their permission) of your toys in use.
 * The gallery stays hidden until you add at least 3. Portrait and landscape photos can be mixed.
 *
 * Example:
 * export const COMMUNITY_PHOTOS: HeroPhoto[] = [
 *   { src: "/banners/family-1.jpg", alt: "A child matching shapes on the wooden sorter" },
 * ];
 */
export const COMMUNITY_PHOTOS: HeroPhoto[] = [];
