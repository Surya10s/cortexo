import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteUrl } from "@/lib/seo";
import { ON_SALE, calcShipping } from "@/lib/constants";
import { brand, spellName } from "@/theme/theme.config";

/**
 * Product feed for Google Merchant Center (free Shopping listings and Shopping ads) and Meta Commerce Manager
 * (Facebook/Instagram Shop, WhatsApp catalogue, catalogue ads). Both read this Google-format RSS file.
 *
 * Add it as a "scheduled fetch" / "data feed URL":  https://<your-domain>/feeds/products.xml
 * It lists every active product, refreshes at most once an hour, and uses the same product IDs as
 * the analytics events (lib/analytics.ts), so ads can match visitors to products.
 */

export const dynamic = "force-dynamic";
export const revalidate = 3600;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;")
    // Characters XML 1.0 does not allow (stray control characters from pasted text).
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

const money = (paise: number) => `${(paise / 100).toFixed(2)} INR`;

/** Google's age groups: newborn (0-3 months), infant (3-12 months), toddler (1-5 years), kids (5-13 years). */
function ageGroup(minMonths: number | null): string | null {
  if (minMonths === null || minMonths === undefined) return null;
  if (minMonths < 3) return "newborn";
  if (minMonths < 12) return "infant";
  if (minMonths < 60) return "toddler";
  return "kids";
}

function plain(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

export async function GET() {
  const products = await prisma.product.findMany({
    where: ON_SALE,
    orderBy: { createdAt: "asc" },
    select: {
      id: true, slug: true, name: true, shortDescription: true, description: true, brand: true, price: true, mrp: true,
      image: true, stock: true, ageMinMonths: true, materials: true,
      category: { select: { name: true } },
      images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 10 },
    },
  });

  const items = products
    // A product without a real photo would be rejected by Google and Meta.
    .filter((p) => p.image && !p.image.includes("coming-soon"))
    .map((p) => {
      const onSale = p.mrp !== null && p.mrp > p.price;
      const description = plain([p.shortDescription, p.description].filter(Boolean).join(" ")).slice(0, 4900) || p.name;
      const age = ageGroup(p.ageMinMonths);
      const extra = p.images.map((i) => i.url).filter((u) => u && u !== p.image && !u.includes("coming-soon"));
      const fields = [
        `<g:id>${esc(p.id)}</g:id>`,
        `<g:title>${esc(p.name.slice(0, 150))}</g:title>`,
        `<g:description>${esc(description)}</g:description>`,
        `<g:link>${esc(absoluteUrl(`/products/${p.slug}`))}</g:link>`,
        `<g:image_link>${esc(absoluteUrl(p.image))}</g:image_link>`,
        ...extra.map((u) => `<g:additional_image_link>${esc(absoluteUrl(u))}</g:additional_image_link>`),
        `<g:availability>${p.stock > 0 ? "in_stock" : "out_of_stock"}</g:availability>`,
        `<g:price>${money(onSale ? p.mrp! : p.price)}</g:price>`,
        ...(onSale ? [`<g:sale_price>${money(p.price)}</g:sale_price>`] : []),
        `<g:shipping><g:country>IN</g:country><g:price>${money(calcShipping(p.price))}</g:price></g:shipping>`,
        `<g:condition>new</g:condition>`,
        `<g:brand>${esc(spellName(p.brand ?? "") || brand.name)}</g:brand>`,
        // No barcodes (GTIN) or manufacturer part numbers for these products.
        `<g:identifier_exists>no</g:identifier_exists>`,
        `<g:google_product_category>Toys &amp; Games &gt; Toys &gt; Educational Toys</g:google_product_category>`,
        ...(p.category ? [`<g:product_type>${esc(p.category.name)}</g:product_type>`] : []),
        ...(age ? [`<g:age_group>${age}</g:age_group>`] : []),
        ...(p.materials?.trim() ? [`<g:material>${esc(p.materials.trim().slice(0, 200))}</g:material>`] : []),
      ];
      return `    <item>\n      ${fields.join("\n      ")}\n    </item>`;
    });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${esc(brand.name)}</title>
    <link>${esc(siteUrl())}</link>
    <description>${esc(brand.description)}</description>
${items.join("\n")}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
