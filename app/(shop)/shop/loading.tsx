import { ListingSkeleton } from "@/components/Skeletons";

// Only /shop: a loading.tsx above pages that can call notFound() makes Next answer 200 before it knows the page is missing.
export default function Loading() {
  return <ListingSkeleton />;
}
