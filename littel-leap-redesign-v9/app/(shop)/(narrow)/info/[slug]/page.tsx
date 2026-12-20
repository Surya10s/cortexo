import { redirect } from "next/navigation";

const ANCHORS: Record<string, string> = {
  about: "about", contact: "contact", shipping: "shipping", returns: "returns",
  "shipping-returns": "shipping", privacy: "privacy", terms: "terms",
};

// Old links like /info/about still work: they forward to the single info page.
export default async function OldInfoLink({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(ANCHORS[slug] ? `/info#${ANCHORS[slug]}` : "/info");
}
