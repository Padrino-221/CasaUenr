import type { Metadata } from "next";
import {
  Heart,
  HandHeart,
  Megaphone,
  PencilLine,
  Buildings,
  PhoneCall,
  ClipboardText,
  CheckCircle,
  HandCoins,
} from "@phosphor-icons/react/dist/ssr";
import { getSiteSections } from "@/lib/site-content";
import { getSiteSettings } from "@/lib/settings";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import WhatsAppWidget from "@/components/site/WhatsAppWidget";
import DesignTokens from "@/components/site/DesignTokens";

export const metadata: Metadata = {
  title: "Give & Support",
  description:
    "Honor God through giving at CASA UENR — support campus evangelism, church building projects, equipment upgrades, and student welfare via mobile money.",
  alternates: { canonical: "/give" },
};

const CAUSE_ICONS = [Megaphone, Buildings, PencilLine, HandHeart];
const STEP_ICONS = [PhoneCall, ClipboardText, CheckCircle, HandCoins];

export const dynamic = "force-dynamic";

export default async function GivePage() {
  const [sections, settings] = await Promise.all([
    getSiteSections(),
    getSiteSettings(),
  ]);

  const give = sections.give as Record<string, unknown>;
  const flow = sections.flow as Record<string, unknown>;
  const branding = sections.branding as Record<string, unknown>;
  const colors = sections.colors as Record<string, string> | undefined;
  const fonts = sections.fonts as Record<string, string> | undefined;
  const styles = sections.styles as Record<string, unknown> | undefined;
  const footer = sections.footer as Record<string, unknown>;

  const giveKicker = (give?.kicker as string) || "Give & Support";
  const giveTitle = (give?.title as string) || "Honoring God Through Giving";
  const giveDesc = (give?.description as string) || "Support campus evangelism, church building projects, equipment upgrades, and student welfare packages.";
  const causes = (give?.causes as { title: string; body: string }[]) || [];
  const momoTitle = (give?.momoTitle as string) || "Pay Dues & Tithe";
  const momoDescription = (give?.momoDescription as string) || "Give your dues, offerings, and welfare contributions directly by mobile money — it takes less than a minute.";
  const momoSteps = (give?.momoSteps as { title: string; body: string }[]) || [];
  const inPersonTitle = (give?.inPersonTitle as string) || "In-Person Giving";
  const inPersonDescription = (give?.inPersonDescription as string) || "Tithes and offerings are also received at every Sunday service (8:00 AM, Sunyani Campus). For bank transfers or other questions, reach our welfare team through the contact page — every gift, however small, advances the Kingdom on campus.";
  const navLinks = (flow?.navGroups as Record<string, unknown>[]) || [];

  const momoAccounts = (give?.momoAccounts as { provider: string; number: string; name: string }[]) || [];
  const displayAccounts = momoAccounts.length > 0
    ? momoAccounts
    : [{ provider: settings.momoProvider, number: settings.momoNumber, name: settings.momoName }];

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
            {giveKicker}
          </span>
          <h1 className="mt-6 text-[2rem] sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.1] max-w-3xl">
            {giveTitle}
          </h1>
          <p className="mt-4 text-[0.9375rem] sm:text-lg font-semibold text-[#EBF2FF]/90 max-w-2xl leading-relaxed">
            {giveDesc}
          </p>
        </div>
      </section>

      {/* Causes */}
      {causes.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 py-16 w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {causes.map((cause, i) => {
              const Icon = CAUSE_ICONS[i % CAUSE_ICONS.length];
              return (
                <div key={cause.title} className="card-premium p-7">
                  <div className="w-12 h-12 rounded-[16px] bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center mb-5">
                    <Icon size={24} weight="duotone" />
                  </div>
                  <h2 className="text-lg font-black text-[#0F172A]">{cause.title}</h2>
                  <p className="text-sm font-semibold text-[#475569] leading-relaxed mt-2">
                    {cause.body}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Pay Dues & Tithe via MoMo */}
      <section id="give" className="max-w-6xl mx-auto px-6 pb-16 w-full scroll-mt-24">
        <div className="rounded-[var(--radius-3xl)] bg-gradient-to-br from-[#1E67FC] to-[#0F53D6] p-8 sm:p-12 text-white relative overflow-hidden">
          <div className="absolute -bottom-20 -right-16 w-[280px] h-[280px] rounded-full bg-[#38BDF8]/25 pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-start gap-5">
              <div className="w-12 h-12 rounded-[16px] bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <HandCoins size={24} weight="duotone" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">{momoTitle}</h2>
                <p className="mt-3 text-[15px] font-semibold text-[#EBF2FF]/90 leading-relaxed max-w-3xl">
                  {momoDescription}
                </p>
              </div>
            </div>

            {/* MoMo account cards */}
            <div className="mt-7 flex flex-wrap gap-4">
              {displayAccounts.map((account, i) => (
                <div key={i} className="inline-flex flex-wrap items-center gap-x-8 gap-y-3 rounded-[var(--radius-2xl)] bg-white/10 border border-white/15 backdrop-blur-md px-6 py-5">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#EBF2FF]/70">
                      Provider
                    </p>
                    <p className="text-lg font-black mt-1">{account.provider}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#EBF2FF]/70">
                      MoMo Number
                    </p>
                    <p className="text-lg font-black mt-1">{account.number}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#EBF2FF]/70">
                      Account Name
                    </p>
                    <p className="text-lg font-black mt-1">{account.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Steps */}
        {momoSteps.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
            {momoSteps.map((step, i) => {
              const Icon = STEP_ICONS[i % STEP_ICONS.length];
              return (
                <div key={step.title} className="card-premium p-6">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-[14px] bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center">
                      <Icon size={20} weight="duotone" />
                    </div>
                    <span className="text-[10px] font-black text-[#94A3B8]">Step {i + 1}</span>
                  </div>
                  <h3 className="text-sm font-black text-[#0F172A] mt-4">{step.title}</h3>
                  <p className="text-[13px] font-semibold text-[#475569] leading-relaxed mt-1.5">
                    {step.body}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* How to give */}
      <section className="max-w-6xl mx-auto px-6 pb-20 w-full">
        <div className="rounded-[var(--radius-3xl)] bg-gradient-to-br from-[#1E67FC] to-[#0F53D6] p-8 sm:p-12 text-white relative overflow-hidden">
          <div className="absolute -bottom-20 -right-16 w-[280px] h-[280px] rounded-full bg-[#38BDF8]/25 pointer-events-none" />
          <div className="relative z-10 flex items-start gap-5">
            <div className="w-12 h-12 rounded-[16px] bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <Heart size={24} weight="duotone" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">{inPersonTitle}</h2>
              <p className="mt-3 text-[15px] font-semibold text-[#EBF2FF]/90 leading-relaxed max-w-3xl">
                {inPersonDescription}
              </p>
            </div>
          </div>
        </div>
      </section>

      <WhatsAppWidget />
      <SiteFooter footer={footer} branding={branding} />
    </div>
  );
}
