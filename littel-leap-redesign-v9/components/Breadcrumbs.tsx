import Link from "next/link";
import JsonLd from "./JsonLd";
import { breadcrumbLd } from "@/lib/seo";

/** Visible breadcrumb trail + BreadcrumbList JSON-LD (the last item is the current page). */
export default function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return (
    <>
      <JsonLd data={breadcrumbLd(all)} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {all.map((it, i) => (
            <li key={it.path} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {i === all.length - 1 ? <span aria-current="page" className="font-medium text-ink">{it.name}</span> : <Link href={it.path} className="hover:text-ink hover:underline">{it.name}</Link>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
