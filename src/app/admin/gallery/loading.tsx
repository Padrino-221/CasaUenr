import { HeaderSkeleton } from "@/components/ui/Skeleton";

export default function GalleryLoading() {
  return (
    <div className="space-y-8 stagger-fade-in">
      <HeaderSkeleton />

      {/* Upload area skeleton */}
      <div className="card-premium p-5 sm:p-6 gap-4 animate-pulse">
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-20 h-20 rounded-[16px] bg-slate-100 border border-dashed border-slate-200" />
          <div className="flex-1 min-w-[220px] space-y-3">
            <div className="h-10 w-full bg-slate-100 rounded-[var(--radius-md)]" />
            <div className="flex gap-3">
              <div className="h-9 w-32 bg-slate-100 rounded-xl" />
              <div className="h-9 w-28 bg-slate-100 rounded-xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Grid skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 animate-pulse">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="card-premium !p-0">
            <div className="aspect-[4/3] bg-slate-100" />
            <div className="p-3.5 space-y-1.5">
              <div className="h-3.5 w-3/4 bg-slate-100 rounded" />
              <div className="h-3 w-1/2 bg-slate-100 rounded opacity-60" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
