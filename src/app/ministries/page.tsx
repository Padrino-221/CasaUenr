import type { Metadata } from "next";
import { getSiteSections } from "@/lib/site-content";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import WhatsAppWidget from "@/components/site/WhatsAppWidget";
import DesignTokens from "@/components/site/DesignTokens";
import MinistriesGrid from "@/components/site/MinistriesGrid";

export const metadata: Metadata = {
  title: "Ministries & Wings",
  description:
    "Find your place to serve and grow at CASA UENR — worship, evangelism, discipleship, welfare, and more ministry wings for students at UENR Sunyani.",
  alternates: { canonical: "/ministries" },
};
export const dynamic = "force-dynamic";

export default async function MinistriesPage() {
  const sections = await getSiteSections();
  const ministries = sections.ministries as Record<string, unknown>;
  const flow = sections.flow as Record<string, unknown>;
  const branding = sections.branding as Record<string, unknown>;
  const colors = sections.colors as Record<string, string> | undefined;
  const fonts = sections.fonts as Record<string, string> | undefined;
  const styles = sections.styles as Record<string, unknown> | undefined;
  const footer = sections.footer as Record<string, unknown>;

  const ministriesKicker = (ministries?.kicker as string) || "Ministries & Wings";
  const ministriesTitle = (ministries?.title as string) || "Find Your Place to Serve & Grow";
  const ministriesDesc = (ministries?.description as string) || "God has given you unique gifts. Plug into one of our specialized wings and sharpen your potential.";
  const items = (ministries?.items as Record<string, unknown>[]) || [];
  const navLinks = (flow?.navGroups as Record<string, unknown>[]) || [];

  return (
    <div className="min-h-screen flex flex-col">
      <DesignTokens colors={colors} fonts={fonts} styles={styles} />
      <SiteNav navLinks={navLinks} branding={branding} />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1E67FC] via-[#1358E2] to-[#0F53D6]" />
        <div className="absolute -bottom-16 -right-8 sm:-bottom-32 sm:-right-20 w-[160px] h-[160px] sm:w-[360px] sm:h-[360px] rounded-full bg-[#38BDF8]/40 pointer-events-none" />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 lg:py-24 text-white">
          <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] bg-white/10 border border-white/15 backdrop-blur-md px-4 py-2 rounded-full">
            {ministriesKicker}
          </span>
          <h1 className="mt-6 text-4xl sm:text-5xl font-black tracking-tight leading-tight max-w-3xl">
            {ministriesTitle}
          </h1>
          <p className="mt-4 text-lg font-semibold text-[#EBF2FF]/90 max-w-2xl">
            {ministriesDesc}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16 w-full">
        <MinistriesGrid items={items as never} />
      </section>

      <WhatsAppWidget />
      <SiteFooter footer={footer} branding={branding} />
    </div>
  );
}
