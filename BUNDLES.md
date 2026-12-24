# New toys and the three gift bundles

33 listings: 28 of the 30 codes you asked for (3 were already in the Curated 20), the bead maze and xylophone used in the bundles, and 3 gift bundles.
Everything is added as a **hidden draft with stock 0**.

Left out after the price check: 50-piece blocks (SNV01228) and kitchen set (SNV01244). Shops sell similar ones to customers at or below our supplier's price.
Their photos (`tb-50-pcs-building-blocks-*`, `tb-wooden-kitchen-set-*`) are still in `public/products` and can be deleted.

## Add them to the shop
In a terminal inside this folder:

1. Preview, changes nothing: `npx tsx scripts/toy-bundles.ts`
2. Add for real, photos on Cloudinary: `npx tsx scripts/toy-bundles.ts --apply --cloudinary`

It adds to the database named in your `.env`. Running it twice is safe.

Already ran the first version? Run it again: it lowers the old prices to the new ones. A price you changed yourself is left alone.

## On the homepage
The "Gift bundles, chosen by age" section and the "Gift bundles" menu link appear by themselves when a bundle is live, and disappear when none is.
Link for adverts and Instagram: `/collections/gift-bundles`

## Bundles
| Bundle | Toys (supplier codes) | Supplier cost | One by one | Bundle price | Left after toy cost |
|---|---|---|---|---|---|
| First Toys, up to 2 years (LL-B01) | Bead maze 1218, ladybug 1296, visual cards 1298, lion 1115, shaker 1156 | ₹718 | ₹1,745 | **₹1,499** | ₹781 (52%) |
| Little Explorer, 2–4 years (LL-B02) | Block cart 1074, rainbow 1059, xylophone 1236, family dolls 1263 | ₹1,200 | ₹2,546 | **₹1,999** | ₹799 (40%) |
| Big Thinker, 4–6 years (LL-B03) | Nut and bolt 1232, balancing game 1025, letter board 1046, block puzzle 1005, busy book 1282 | ₹1,325 | ₹2,595 | **₹2,199** | ₹874 (40%) |

"Left after toy cost" is before GST, free delivery, packing, payment fees, the 2% online discount and adverts.
If you change a price in the admin, also correct "Bought one by one" in that bundle's Specifications.

## Before you tick Active
The script prints a checklist for every toy. The ones that matter most:

- **ISI mark:** by law, toys for children under 14 sold in India must carry it (Toys Quality Control Order, 2020). Ask the supplier for the BIS licence number of each toy, and buy only the marked ones. The catalogue does not mention it.
- **Under-3 toys (LL-121 to LL-127, both younger bundles):** pull hard on wheels, cords and faces. Anything that fits inside a 32 mm wide tube is a choking hazard: change that toy to 3 years+ and take it out of the bundle.
- **2–4 bundle:** take the two small balls out of the rainbow set before packing.
- **0–2 bundle:** order the 12–24 months visual cards, as in the photo.
- **Family dolls (LL-127):** you wrote 12633; we read it as SNV01263. SNV01233 is a bear dress-up puzzle.
- **Jingle stick (LL-128):** leave out the black round-ear mouse design. It looks like a well-known cartoon character.
- **Block puzzle (LL-142):** the supplier's photo carries another seller's web address. Use your own photo.
- **Shapes puzzle (LL-132) and assembly truck (LL-138):** the supplier photos are small, so take your own.
- **Bear boat (LL-129) and magnetic tiles (LL-146) are plastic**, and the cards and busy books are printed. The listings say so.
- **Stock:** a bundle has its own stock number. It does not go down when you sell the same toy separately.

Then tick Active on the "Gift Bundles" category. The collection is already on.
The shop says the bundles cost less than the toys one by one, so put the single toys on sale too, at the list prices.

## Files
`components/GiftBundles.tsx` (homepage section), `scripts/toy-bundles-data.ts` (texts and prices), `scripts/toy-bundles.ts` (importer), `tests/toy-bundles.test.ts`, `public/products/tb-*.jpg` (127 photos).
