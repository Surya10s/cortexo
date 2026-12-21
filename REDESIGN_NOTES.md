# Redesign notes

## If you copied the update over your existing folder

Delete these old files. Nothing uses them any more:

- `components/HeroCarousel.tsx`
- `app/fonts/fredoka-latin-wght-normal.woff2`
- `app/fonts/nunito-latin-wght-normal.woff2`
- `app/fonts/syne-latin-wght-normal.woff2` and `app/fonts/Syne-OFL.txt`
- `app/fonts/outfit-latin-wght-normal.woff2` and `app/fonts/Outfit-OFL.txt`
- `components/FilterShell.tsx` and `components/QuickAdd.tsx`

The update replaces the earlier "playful look" patch, so you don't need to apply that first.

## Adding your own photos

Until you add photos, the homepage hero shows your product photos.

1. Put up to three photos in `public/banners/` (for example `hero-1.jpg`, `hero-2.jpg`, `hero-3.jpg`).
   Use JPG or WebP files about 1200 px on the long side. The first fills the large rounded frame, the next two the
   small ones, so keep the main subject near the centre.
2. List them in `lib/banners.ts`:

   ```ts
   export const HERO_PHOTOS: HeroPhoto[] = [
     { src: "/banners/hero-1.jpg", alt: "Child stacking a wooden rainbow" },
     { src: "/banners/hero-2.jpg", alt: "Hands sorting coloured pegs" },
     { src: "/banners/hero-3.jpg", alt: "Wooden city blocks on a play mat" },
   ];
   ```

3. Deploy as usual. If you list fewer than three, product photos fill the rest.

The homepage "From our families" gallery works the same way: list real customer photos (with permission) in
`COMMUNITY_PHOTOS` in `lib/banners.ts`. It appears once you add at least three. Until then that section shows only
verified reviews, and is hidden if there are none.

Only use photos you have the rights to. For photos showing children, you need their parents' permission.

## Broken product photos on the live site

Product photos such as `/products/ll-rainbow.jpg` live in `public/products/`. If your host doesn't have those files,
the photos show as broken. Either deploy this folder, which includes them, or move them to Cloudinary:

1. Add `CLOUDINARY_URL` to `.env` (Cloudinary dashboard > Settings > API Keys > "API environment variable"),
   and make sure `DATABASE_URL` points at your live database.
2. Preview: `npx tsx scripts/images-to-cloudinary.ts`
3. Apply: `npx tsx scripts/images-to-cloudinary.ts --apply` (saves a backup of the old links first).

Also add `CLOUDINARY_URL` to your host's environment settings so photo uploads in the admin work.

## Settings worth checking before going live

- `NEXT_PUBLIC_SUPPORT_EMAIL`: the footer's support email button and order emails use it. Until it is set they show
  `support@example.com`.
- The announcement bar does not mention the WELCOME10 coupon. If you want it there, add it in
  `components/AnnouncementBar.tsx` once the coupon is active in your live admin.
