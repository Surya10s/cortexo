import { ListingSkeleton } from "@/components/Skeletons";

// Shown instantly for every shop page that has no closer loading.tsx (shop, category, age, skills, collections, home...).
export default function Loading() {
  return <ListingSkeleton />;
}
