import type { Metadata } from "next";
import { EnvelopeSimple, Phone, MapPin, Clock } from "@phosphor-icons/react/dist/ssr";
import { getSiteSections } from "@/lib/site-content";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import ContactForm from "@/components/site/ContactForm";
import WhatsAppWidget from "@/components/site/WhatsAppWidget";
import DesignTokens from "@/components/site/DesignTokens";

export const metadata: Metadata = {
  title: "Contact / New Here",
  description:
    "Visiting CASA UENR for the first time or need prayer? Reach out to our team instantly — contact details, service times, and directions to our Sunyani campus.",
  alternates: { canonical: "/contact" },
};
export const dynamic = "force-dynamic";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ request?: string }>;
}) {
  const { request } = await searchParams;
  const sections = await getSiteSections();
  const contact = sections.contact as Record<string, unknown>;
  const events = sections.events as Record<string, unknown>;
  const flow = sections.flow as Record<string, unknown>;
  const branding = sections.branding as Record<string, unknown>;
  const colors = sections.colors as Record<string, string> | undefined;
  const fonts = sections.fonts as Record<string, string> | undefined;
  const styles = sections.styles as Record<string, unknown> | undefined;
  const footer = sections.footer as Record<string, unknown>;

  const contactTitle = (contact?.title as string) || "We'd Love to Hear From You";
  const contactDesc = (contact?.description as string) || "Visiting for the first time? Need prayer? Reach out to our team instantly.";
  const contactEmail = (contact?.email as string) || "info@casa-uenr.org";
  const contactPhone = (contact?.phone as string) || "+233 XX XXX XXXX";
  const contactAddress = (contact?.address as string) || "Sunyani Campus, UENR";
  const navLinks = (flow?.navGroups as Record<string, unknown>[]) || [];

  const weeklyGatherings = (events?.weeklyGatherings as { name: string; time: string; venue: string }[]) || [];
  const serviceTimes = weeklyGatherings.length > 0
    ? weeklyGatherings.map((g) => `${g.name} @ ${g.time}`).join(" · ")
    : "Sundays @ 8:00 AM · Midweek Word & Prayer @ 6:30 PM";

  const CONTACTS = [
    { icon: EnvelopeSimple, label: "Email", value: contactEmail, href: `mailto:${contactEmail}` },
    { icon: Phone, label: "Helpline / WhatsApp", value: contactPhone, href: `tel:${contactPhone.replace(/\s/g, "")}` },
    { icon: MapPin, label: "Physical Meeting Venue", value: contactAddress, href: undefined },
    { icon: Clock, label: "Service Times", value: serviceTimes, href: undefined },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <DesignTokens colors={colors} fonts={fonts} styles={styles} />
      <SiteNav navLinks={navLinks} branding={branding} />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1E67FC] via-[#1358E2] to-[#0F53D6]" />
        <div className="absolute -bottom-16 -right-8 sm:-bottom-32 sm:-right-20 w-[160px] h-[160px] sm:w-[360px] sm:h-[360px] rounded-full bg-[#38BDF8]/40 pointer-events-none" />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 lg:py-24 text-white">
          <h1 className="text-[2rem] sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.1]">
            {contactTitle}
          </h1>
          <p className="mt-4 text-[0.9375rem] sm:text-lg font-semibold text-[#EBF2FF]/90 max-w-2xl leading-relaxed">
            {contactDesc}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8">
        <div className="lg:col-span-7">
          <ContactForm defaultRequestType={request} />
        </div>

        <div className="lg:col-span-5 space-y-3 sm:space-y-4">
          {CONTACTS.map((c) => {
            const Icon = c.icon;
            const content = (
              <div className="card-premium p-5 !flex-row !items-center gap-4 hover:!border-[#1E67FC]/25">
                <div className="w-11 h-11 rounded-[14px] bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center shrink-0">
                  <Icon size={20} weight="duotone" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8]">{c.label}</p>
                  <p className="text-sm font-bold text-[#0F172A] mt-0.5 break-words">{c.value}</p>
                </div>
              </div>
            );
            return c.href ? (
              <a key={c.label} href={c.href} className="block">{content}</a>
            ) : (
              <div key={c.label}>{content}</div>
            );
          })}

          <div className="rounded-[20px] p-5 bg-gradient-to-br from-[#1E67FC] to-[#0F53D6]">
            <p className="text-sm font-black text-white">New here?</p>
            <p className="text-[13px] font-semibold text-white/90 mt-1 leading-relaxed">
              Come as you are. Join us this Sunday at 8:00 AM — there&apos;s a place for you.
            </p>
          </div>
        </div>
      </section>

      <WhatsAppWidget />
      <SiteFooter footer={footer} branding={branding} />
    </div>
  );
}
