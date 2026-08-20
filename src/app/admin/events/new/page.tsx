import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { requireAuth } from "@/lib/auth-guards";
import EventForm from "@/components/admin/EventForm";

export const metadata = { title: "New Event" };

export default async function NewEventPage() {
  await requireAuth();

  return (
    <div className="space-y-6 stagger-fade-in">
      <Link href="/admin/events" className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#1E67FC] hover:text-[#0F53D6] transition-colors">
        <ArrowLeft size={13} weight="bold" />
        <span>Back to Events</span>
      </Link>
      <header>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">New Event</h1>
        <p className="text-xs uppercase font-black text-slate-500 tracking-widest mt-2">
          It will be visible on the public calendar once published
        </p>
      </header>
      <EventForm />
    </div>
  );
}
