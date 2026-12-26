import { Skeleton } from "@/registry/ui/skeleton";

export default function SkeletonExample() {
  return (
    <div role="status" className="flex max-w-sm items-center gap-4">
      <span className="sr-only">Loading the profile</span>
      <Skeleton className="size-12 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4" />
      </div>
    </div>
  );
}
