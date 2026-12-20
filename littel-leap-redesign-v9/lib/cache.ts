import { revalidateTag } from "next/cache";

/** One tag covers every cached storefront query (see lib/data.ts). Call after anything the shop displays changes. */
export const CATALOG_TAG = "catalog";
export function revalidateCatalog() {
  try { revalidateTag(CATALOG_TAG); } catch { /* outside a request (scripts/tests): nothing to revalidate */ }
}
