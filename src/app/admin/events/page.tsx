import Link from "next/link";
import { Plus, PencilSimple, TrashSimple, CalendarBlank } from "@phosphor-icons/react/dist/ssr";
import { requireAuth } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import DeleteButton from "@/components/admin/DeleteButton";
import ServerPagination from "@/components/ui/ServerPagination";
import FilterBar from "@/components/ui/FilterBar";
import { deleteEvent } from "./actions";

export const metadata = { title: "Events" };

const PER_PAGE = 10;

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; status?: string; category?: string }>;
}) {
  const { page: pageParam, q, status, category } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const user = await requireAuth();
  const isRegional = user.role === "REGIONAL_ADMIN";

  const baseWhere =
    user.role === "LOCAL_ADMIN"
      ? { churchId: user.churchId ?? "" }
      : user.role === "REGIONAL_ADMIN"
      ? { regionId: user.regionId ?? "" }
      : {};

  // Build filter conditions
  const AND: Record<string, unknown>[] = [];
  if (q) {
    AND.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { venue: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
      ],
    });
  }
  if (status) {
    AND.push({ status });
  }
  if (category) {
    AND.push({ category: { equals: category, mode: "insensitive" } });
  }

  const where = AND.length > 0 ? { ...baseWhere, AND } : baseWhere;

  const [events, total, categories] = await Promise.all([
    db.event.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
    db.event.count({ where }),
    db.event.findMany({
      where: baseWhere,
      distinct: ["category"],
      select: { category: true },
    }),
  ]);

  const totalPages = Math.ceil(total / PER_PAGE);

  const categoryOptions = [
    { label: "All Categories", value: "" },
    ...categories
      .map((c) => c.category)
      .filter((c): c is string => !!c)
      .sort()
      .map((c) => ({
        label: c,
        value: c,
      })),
  ];

  return (
    <div className="space-y-8 stagger-fade-in">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#1E67FC] block mb-2">
              Calendar
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight leading-none">
              Events
            </h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">
              {isRegional ? "Manage events across your region" : "Manage the events shown on the public calendar"}
            </p>
          </div>
          <Link href="/admin/events/new" className="btn-primary !py-3 !px-5 !text-xs">
            <Plus size={16} weight="bold" />
            <span>New Event</span>
          </Link>
        </div>
      </header>

      <FilterBar
        searchPlaceholder="Search events…"
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { label: "All Statuses", value: "" },
              { label: "Published", value: "PUBLISHED" },
              { label: "Draft", value: "DRAFT" },
            ],
          },
          {
            key: "category",
            label: "Category",
            options: categoryOptions,
          },
        ]}
      />

      <div className="card-premium !p-0">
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
              {events.map((event) => (
                <tr key={event.id}>
                  <td className="font-bold">
                    <span className="flex items-center gap-2">
                      <CalendarBlank size={15} weight="duotone" className="text-[#1E67FC] shrink-0" />
                      {event.title}
                    </span>
                  </td>
                  <td className="text-[#475569]">
                    {new Date(event.date).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="text-[#475569]">{event.time ?? "—"}</td>
                  <td className="text-[#475569]">{event.venue ?? "—"}</td>
                  <td>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1E67FC] bg-[#1E67FC]/5 px-2 py-0.5 rounded-md border border-[#1E67FC]/10">
                      {event.category ?? "General"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                        event.status === "PUBLISHED"
                          ? "text-emerald-600 bg-emerald-50 border-emerald-200/60"
                          : "text-amber-600 bg-amber-50 border-amber-200/60"
                      }`}
                    >
                      {event.status}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/events/${event.id}/edit`}
                        className="p-2 rounded-[10px] text-[#475569] hover:bg-[#F4F7FC] hover:text-[#1E67FC] transition-all"
                        aria-label="Edit"
                      >
                        <PencilSimple size={16} weight="duotone" />
                      </Link>
                      <form action={deleteEvent}>
                        <input type="hidden" name="eventId" value={event.id} />
                        <DeleteButton confirmMessage="Delete this event?">
                          <TrashSimple size={16} weight="duotone" />
                        </DeleteButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#94A3B8] font-semibold">
                    No events yet — create your first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ServerPagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={total}
        perPage={PER_PAGE}
        itemLabel="events"
      />
    </div>
  );
}
