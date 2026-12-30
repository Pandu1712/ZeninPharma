export function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-paleblue-100/80 ${className}`}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-3xl border border-paleblue-100 bg-white p-4">
      <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
      <div className="mt-4 space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-9 w-20 rounded-xl" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-4 rounded-3xl border border-paleblue-100 bg-white p-6">
      <Skeleton className="h-6 w-48" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
      <Skeleton className="h-10 w-36" />
    </div>
  );
}
