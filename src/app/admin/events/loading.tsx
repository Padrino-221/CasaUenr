import { HeaderSkeleton } from "@/components/ui/Skeleton";

export default function EventsLoading() {
  return (
    <div className="space-y-8 stagger-fade-in">
      <HeaderSkeleton />

      <div className="card-premium !p-0 animate-pulse">
        <div className="overflow-x-auto">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Time</th>
                <th>Venue</th>
                <th>Category</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {[...Array(5)].map((_, i) => (
                <tr key={i}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-slate-100" />
                      <div className="h-4 w-40 bg-slate-100 rounded" />
                    </div>
                  </td>
                  <td>
                    <div className="h-4 w-20 bg-slate-100 rounded" />
                  </td>
                  <td>
                    <div className="h-4 w-16 bg-slate-100 rounded" />
                  </td>
                  <td>
                    <div className="h-4 w-28 bg-slate-100 rounded" />
                  </td>
                  <td>
                    <div className="h-5 w-16 bg-slate-100 rounded" />
                  </td>
                  <td>
                    <div className="h-5 w-16 bg-slate-100 rounded" />
                  </td>
                  <td className="text-right">
                    <div className="flex justify-end gap-1">
                      <div className="w-8 h-8 bg-slate-100 rounded-[10px]" />
                      <div className="w-8 h-8 bg-slate-100 rounded-[10px]" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
