import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import EventForm from "@/components/admin/EventForm";

export const metadata = { title: "Edit Event" };

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  const { id } = await params;

  const event = await db.event.findUnique({ where: { id } });
  if (!event) notFound();

  // Only allow editing events within the user's scope
  const allowed =
    (user.role === "REGIONAL_ADMIN" && event.regionId === user.regionId && !event.churchId) ||
    (user.role === "LOCAL_ADMIN" && event.churchId === user.churchId);
  if (!allowed) notFound();

  return (
    <div className="space-y-6 stagger-fade-in">
      <Link href="/admin/events" className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#1E67FC] hover:text-[#0F53D6] transition-colors">
        <ArrowLeft size={13} weight="bold" />
        <span>Back to Events</span>
      </Link>
      <header>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">Edit Event</h1>
        <p className="text-xs uppercase font-black text-slate-500 tracking-widest mt-2">
          {event.title}
        </p>
      </header>
      <EventForm
        event={{
          id: event.id,
          title: event.title,
          description: event.description,
          date: event.date.toISOString(),
          endDate: event.endDate?.toISOString(),
          time: event.time,
          venue: event.venue,
          category: event.category,
          status: event.status,
        }}
      />
    </div>
  );
}
