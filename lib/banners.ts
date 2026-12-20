/**
 * Homepage hero photos.
 *
 * The hero shows three photos in shape-sorter frames: a large arch, a circle and a quarter-round.
 * Add up to three lifestyle photos (children playing, toys in use) here, in that order. Put the files in
 * /public/banners and use landscape or square images at least 1200 px wide. Any frame without a photo of
 * yours shows one of your featured or newest products instead, so the hero never looks empty.
 *
 * Example:
 * export const HERO_PHOTOS: HeroPhoto[] = [
 *   { src: "/banners/hero-1.jpg", alt: "A toddler stacking wooden rainbow arches on a rug" },
 *   { src: "/banners/hero-2.jpg", alt: "Close-up of small hands threading a wooden bead" },
 *   { src: "/banners/hero-3.jpg", alt: "Two children building a city from wooden blocks" },
 * ];
 *
 * Only use photos you have the rights to, and get a parent's written consent for any photo of a child.
 */
export type HeroPhoto = { src: string; alt: string };

export const HERO_PHOTOS: HeroPhoto[] = [];
