# Redesign notes

## If you copied the update over your existing folder

Delete these three old files. Nothing uses them any more:

- `components/HeroCarousel.tsx`
- `app/fonts/fredoka-latin-wght-normal.woff2`
- `app/fonts/nunito-latin-wght-normal.woff2`

The update replaces the earlier "playful look" patch, so you don't need to apply that first.

## Adding your own hero photos

Until you add photos, the homepage hero shows your product photos in the three shapes.

1. Put up to three photos in `public/banners/` (for example `hero-1.jpg`, `hero-2.jpg`, `hero-3.jpg`).
   Use JPG or WebP files about 1200 px on the long side. They fill an arch, a circle and a quarter-circle in that order,
   so keep the main subject near the centre.
2. List them in `lib/banners.ts`:

   ```ts
   export const HERO_PHOTOS: HeroPhoto[] = [
     { src: "/banners/hero-1.jpg", alt: "Child stacking a wooden rainbow" },
     { src: "/banners/hero-2.jpg", alt: "Hands sorting coloured pegs" },
     { src: "/banners/hero-3.jpg", alt: "Wooden city blocks on a play mat" },
   ];
   ```

3. Deploy as usual. If you list fewer than three, product photos fill the rest.

Only use photos you have the rights to. For photos showing children, you need their parents' permission.

## Settings worth checking before going live

- `NEXT_PUBLIC_SUPPORT_EMAIL`: the footer's support email button and order emails use it. Until it is set they show
  `support@example.com`.
- The announcement bar does not mention the WELCOME10 coupon. If you want it there, add it in
  `components/AnnouncementBar.tsx` once the coupon is active in your live admin.
