import { SiteHeader, type NavData } from "./HeaderClient";
import { getArticles, getCategories, getCollections, getTaxonomyCounts } from "@/lib/data";
import { AGE_GROUPS, SKILLS } from "@/lib/taxonomy";
import { GIFT_COLLECTION } from "@/lib/banners";

/** Loads the catalogue links once on the server; the header itself (menu, search, cart) is a client component. */
export default async function Navbar() {
  const [categories, counts, collections, articles] = await Promise.all([getCategories(), getTaxonomyCounts(), getCollections(), getArticles()]);
  const nav: NavData = {
    ages: AGE_GROUPS.filter((a) => (counts.ages[a.slug] ?? 0) > 0).map((a) => ({ slug: a.slug, label: a.label, emoji: a.emoji })),
    skills: SKILLS.filter((s) => (counts.skills[s.slug] ?? 0) > 0).map((s) => ({ slug: s.slug, label: s.label.split(" & ")[0], emoji: s.emoji })),
    categories: categories.map((c) => ({ slug: c.slug, name: c.name })),
    hasCollections: collections.length > 0,
    hasGifts: collections.some((c) => c.slug === GIFT_COLLECTION),
    hasArticles: articles.length > 0,
  };
  return <SiteHeader nav={nav} />;
}
