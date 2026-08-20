import { HeaderSkeleton } from "@/components/ui/Skeleton";

export default function InboxLoading() {
  return (
    <div className="space-y-8 stagger-fade-in">
      <HeaderSkeleton />

      <div className="space-y-4 animate-pulse">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card-premium p-5 sm:p-6 gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-[14px] bg-slate-100" />
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-slate-100 rounded" />
                  <div className="h-3 w-24 bg-slate-100 rounded opacity-60" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-5 w-16 bg-slate-100 rounded" />
                <div className="flex gap-1">
                  <div className="w-20 h-8 bg-slate-100 rounded-[10px]" />
                  <div className="w-8 h-8 bg-slate-100 rounded-[10px]" />
                </div>
              </div>
            </div>
            <div className="h-16 bg-slate-50 rounded-[var(--radius-md)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
