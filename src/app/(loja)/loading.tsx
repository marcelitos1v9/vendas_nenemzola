import { GridSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="py-10">
      <div className="skeleton mb-8 h-10 w-56 rounded-full" />
      <GridSkeleton />
    </div>
  );
}
