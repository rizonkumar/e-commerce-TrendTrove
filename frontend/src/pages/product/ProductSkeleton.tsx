import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";

export const ProductSkeleton = () => (
  <LoadingRegion label="Loading product">
    <div className="grid gap-10 pt-8 lg:grid-cols-12">
      <div className="flex flex-col-reverse gap-3 md:flex-row lg:col-span-7">
        <div className="flex gap-3 md:w-20 md:flex-col">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="aspect-[13/15] w-16 md:w-full" />
          ))}
        </div>
        <Skeleton className="aspect-[13/15] flex-1" />
      </div>
      <div className="space-y-5 lg:col-span-5">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-9 w-4/5" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-20 w-full" />
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-10 w-12" />
          ))}
        </div>
        <Skeleton className="h-13 w-full" />
      </div>
    </div>
  </LoadingRegion>
);
