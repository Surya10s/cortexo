# The Curated 20: adding the new products

20 educational toys selected from the Sri NeeVee Enterprises catalogue (09 Dec 2026), with full listings, photos and prices.

## What changed in this code
| File | What |
|---|---|
| `scripts/curated-collection-data.ts` | The 20 listings: names, prices, ages, skills, benefits, how to play, play ideas, in the box, safety, FAQs, SEO, plus an internal "check before live" list per product |
| `scripts/curated-collection.ts` | Importer. Adds the 20 as **hidden drafts** (stock 0) plus a hidden "The Curated 20" collection. Never changes or deletes anything; skips any product whose slug, SKU or name already exists |
| `public/products/ll-*.jpg` | 20 product photos from the supplier catalogue, on a 4:5 white canvas so cards show the whole toy |
| `components/BoughtTogether.tsx` | Fix: on phones, a long product name in "Pairs well with" made the whole page wider than the screen (`grid-cols-1` added) |
| `package.json` | `npm run db:curated` shortcut |

## How to add them
1. Deploy this code (so `/products/ll-*.jpg` exist on the live site).
2. Preview, changes nothing: `npx tsx scripts/curated-collection.ts --dry-run`
3. Add as hidden drafts: `ALLOW_CURATED=yes npm run db:curated`
   (or add `-- --cloudinary` to put the photos on Cloudinary instead).
4. For each product in Admin → Products: check the box against the printed checklist, add the pack MRP if you want a strike-through price, set stock, tick Active.
5. Admin → Collections → The Curated 20 → Active (and Show on homepage if you like).

Nothing is claimed that the catalogue doesn't support: no dimensions, no "non-toxic" or BIS claims. Add those once the supplier confirms them.
