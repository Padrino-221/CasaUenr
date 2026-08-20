import type { Metadata } from "next";
import { CalendarBlank, Clock, MapPin, Info } from "@phosphor-icons/react/dist/ssr";
import { cldImageUrl } from "@/lib/cloudinary";
import { getSiteSections } from "@/lib/site-content";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import WhatsAppWidget from "@/components/site/WhatsAppWidget";
import DesignTokens from "@/components/site/DesignTokens";

export const metadata: Metadata = {
  title: "Events & Calendar",
  description:
    "Never miss a CASA UENR service, All-Night, campus crusade, or academic workshop. See weekly gatherings and upcoming events at UENR Sunyani.",
  alternates: { canonical: "/events" },
};

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const sections = await getSiteSections();

  const eventsSection = sections.events as Record<string, unknown>;
  const flow = sections.flow as Record<string, unknown>;
  const branding = sections.branding as Record<string, unknown>;
  const colors = sections.colors as Record<string, string> | undefined;
  const fonts = sections.fonts as Record<string, string> | undefined;
  const styles = sections.styles as Record<string, unknown> | undefined;
  const footer = sections.footer as Record<string, unknown>;

  const eventsKicker = (eventsSection?.kicker as string) || "Events & Calendar";
  const eventsTitle = (eventsSection?.title as string) || "What's Happening at CASA";
  const eventsDesc = (eventsSection?.description as string) || "Never miss an All-Night, campus crusade, social hangout, or academic workshop.";
  const weeklyGatherings = (eventsSection?.weeklyGatherings as { name: string; time: string; venue: string }[]) || [];
  const eventItems = (eventsSection?.items as { title: string; date: string; time: string; venue: string; category: string; description: string; image: string }[]) || [];
  const navLinks = (flow?.navGroups as Record<string, unknown>[]) || [];

  return (
    <div className="min-h-screen flex flex-col">
      <DesignTokens colors={colors} fonts={fonts} styles={styles} />
      <SiteNav navLinks={navLinks} branding={branding} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1E67FC] via-[#1358E2] to-[#0F53D6]" />
        <div className="absolute -bottom-16 -right-8 sm:-bottom-32 sm:-right-20 w-[160px] h-[160px] sm:w-[360px] sm:h-[360px] rounded-full bg-[#38BDF8]/40 pointer-events-none" />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 lg:py-24 text-white">
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] bg-white/10 border border-white/15 backdrop-blur-md px-3.5 sm:px-4 py-2.5 rounded-full">
            {eventsKicker}
          </span>
          <h1 className="mt-5 text-[2rem] sm:text-4xl lg:text-5xl font-black tracking-tight leading-[0.92] max-w-3xl">
            {eventsTitle}
          </h1>
          <p className="mt-4 text-[0.9375rem] sm:text-lg font-semibold text-[#EBF2FF]/90 max-w-2xl leading-relaxed">
            {eventsDesc}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 h-fit">
            <div className="card-premium p-6 border-l-4 border-l-[#1E67FC]">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center shrink-0">
                  <Info size={18} weight="bold" />
                </div>
                <h3 className="text-sm font-black text-[#0F172A] uppercase tracking-wider">Weekly Gatherings</h3>
              </div>
              {weeklyGatherings.length > 0 ? (
                <ul className="space-y-4">
                  {weeklyGatherings.map((g, i) => (
                    <li key={i} className="border-b border-[#F1F5F9] pb-3 last:border-0 last:pb-0">
                      <p className="text-xs font-black text-[#0F172A]">{g.name}</p>
                      <p className="text-[11px] font-semibold text-[#475569] mt-0.5">{g.time} — {g.venue}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs font-semibold text-[#94A3B8]">No gatherings configured.</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-1">Upcoming Schedule</h2>
            {eventItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {eventItems.map((event, idx) => {
                  const eventDate = event.date ? new Date(event.date) : null;
                  return (
                    <div key={idx} className="card-premium overflow-hidden group hover:-translate-y-0.5 transition-all duration-300">
                      <div className="relative aspect-[16/9] bg-[#F4F7FC] overflow-hidden">
                        {event.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={cldImageUrl(event.image, 600)}
                            alt={event.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <CalendarBlank size={40} weight="duotone" className="text-[#94A3B8]" />
                          </div>
                        )}
                        {eventDate && !isNaN(eventDate.getTime()) && (
                          <div className="absolute top-3 left-3 bg-white rounded-xl px-3 py-2 text-center border border-[#E2E8F0]">
                            <span className="block text-[10px] font-black uppercase tracking-wider text-[#94A3B8]">{eventDate.toLocaleDateString(undefined, { month: "short" })}</span>
                            <span className="block text-xl font-black text-[#0F172A] leading-none">{eventDate.getDate()}</span>
                          </div>
                        )}
                        {event.category && (
                          <span className="absolute top-3 right-3 text-[10px] font-black uppercase tracking-wider text-[#1E67FC] bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-[#E2E8F0]">
                            {event.category}
                          </span>
                        )}
                      </div>
                      <div className="p-5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#475569] mb-2">
                          <Clock size={13} weight="duotone" className="text-[#94A3B8]" />
                          <span>{event.time || "Time TBA"}</span>
                        </div>
                        <h3 className="text-base font-black text-[#0F172A] leading-snug">{event.title}</h3>
                        {event.description && <p className="text-[13px] font-semibold text-[#475569] leading-relaxed mt-2 line-clamp-2">{event.description}</p>}
                        {event.venue && (
                          <p className="flex items-center gap-1.5 text-xs font-bold text-[#475569] mt-3">
                            <MapPin size={13} weight="duotone" className="text-[#1E67FC]" />{event.venue}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="card-premium p-10 text-center max-w-xl mx-auto py-14">
                <div className="w-12 h-12 rounded-full bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center mx-auto mb-4">
                  <CalendarBlank size={22} weight="duotone" />
                </div>
                <h3 className="text-base font-black text-[#0F172A]">No upcoming events scheduled</h3>
                <p className="text-xs font-semibold text-[#475569] mt-2 max-w-sm mx-auto leading-relaxed">We are preparing our next series of crusades, night services, and seminars. Keep checking back.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <WhatsAppWidget />
      <SiteFooter footer={footer} branding={branding} />
    </div>
  );
}
