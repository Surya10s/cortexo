# Theme guide

Everything visual is controlled from **two files**:

| What you want to change | Edit this file |
|---|---|
| Colors (primary, secondary, text, backgrounds, status colors) | `theme/theme.config.ts` |
| Fonts (heading font, body font) | `lib/fonts.tsx` |
| Store name | `NEXT_PUBLIC_STORE_NAME` in `.env` |

## Change the colors
Open `theme/theme.config.ts`, edit the `palette` hex values, save. The storefront, admin, Razorpay popup,
emails and browser address-bar color all follow. Darker/lighter shades (`primary-dark`, `primary-soft`,
`primary-tint`, borders, muted text...) are calculated from your colors automatically. To pin one
yourself, add it under `overrides`.

Current palette: burgundy (#70002A) on ivory and oat, charcoal text, with lavender, honey, sage and peach accents.
`npm test` checks that every text colour stays readable on every background.

## Change the fonts
Open `lib/fonts.tsx`, swap the `Fredoka` / `DM Sans` files for another font. Keep the `variable` names.
`font-heading` is used for titles and the brand, `font-body` for everything else (it is also the default).

## Using the theme in code
```tsx
<button className="btn btn-primary">Buy</button>           // shared button (see app/globals.css)
<input className="input" />                                // shared input
<h1 className="font-heading text-ink">Title</h1>
<p className="text-muted">Helper text</p>
<div className="rounded-xl border border-line bg-surface bg-primary/10" />
```
In raw CSS / `<style>` blocks: `color: rgb(var(--color-primary)); background: rgb(var(--color-primary) / .1);`

| Token | Used for |
|---|---|
| `primary`, `primary-dark`, `primary-soft`, `primary-tint`, `on-primary` | brand color, hover, light backgrounds, soft borders, text on primary |
| `secondary`, `secondary-dark`, `secondary-soft`, `on-secondary` | hero banner and secondary sections |
| `ink`, `ink-soft`, `muted`, `subtle` | text from strongest to faintest |
| `canvas`, `surface`, `surface-alt`, `line`, `line-strong` | page background, cards, fills, borders |
| `success`, `danger`, `warning` (+ `-soft`) | status colors |

Add a brand-new token by adding one line to `palette` in `theme.config.ts`; Tailwind picks it up automatically.

## Guard rail
`npm run check:theme` fails if anyone hard-codes a hex color, a `stone-*` class or `bg-black` again.
Add it to CI next to `npm run typecheck` and `npm test`.
