import type { Metadata } from "next";
import { Target, Compass, BookOpenText, ImageSquare } from "@phosphor-icons/react/dist/ssr";
import { cldImageUrl } from "@/lib/cloudinary";
import { getSiteSections } from "@/lib/site-content";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import WhatsAppWidget from "@/components/site/WhatsAppWidget";
import DesignTokens from "@/components/site/DesignTokens";

export const metadata: Metadata = {
  title: "About",
  description:
    "Discover the story, vision, and mission of CASA UENR — Christ Apostolic Students & Associates at the University of Energy and Natural Resources, Sunyani.",
  alternates: { canonical: "/about" },
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const sections = await getSiteSections();

  const about = sections.about as Record<string, unknown>;
  const leadership = sections.leadership as Record<string, unknown>;
  const flow = sections.flow as Record<string, unknown>;
  const branding = sections.branding as Record<string, unknown>;
  const colors = sections.colors as Record<string, string> | undefined;
  const fonts = sections.fonts as Record<string, string> | undefined;
  const styles = sections.styles as Record<string, unknown> | undefined;
  const footer = sections.footer as Record<string, unknown>;

  const aboutKicker = (about?.kicker as string) || "About Us";
  const aboutTitle = (about?.title as string) || "Anchored in Faith. Commissioned for Impact.";
  const aboutDesc = (about?.description as string) || "Discover our journey, our faith foundation, and the student leadership driving the mission at UENR.";
  const vision = (about?.vision as string) || "To raise Spirit-filled, morally upright, and intellectually sound leaders who influence academia, industry, and society for Christ.";
  const mission = (about?.mission as string) || "To preach the Gospel of Jesus Christ, nurture student believers through disciple-making, and create an inclusive family atmosphere for all UENR students.";
  const statementOfFaith = (about?.statementOfFaith as string) || "We believe in the authority of Scripture, the deity of Jesus Christ, salvation by grace through faith, the power of the Holy Spirit, and the local church as the engine for local and global transformation.";

  const leadershipKicker = (leadership?.kicker as string) || "Our Team";
  const leadershipTitle = (leadership?.title as string) || "Executive Leadership";
  const leadershipDesc = (leadership?.description as string) || "The current CASA executives serving the campus community.";
  const leaders = (leadership?.members as { name: string; role: string; photo: string; profile: string }[]) || [];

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
            {aboutKicker}
          </span>
          <h1 className="mt-5 text-[2rem] sm:text-4xl lg:text-5xl font-black tracking-tight leading-none max-w-3xl">
            {aboutTitle}
          </h1>
          <p className="mt-4 text-[0.9375rem] sm:text-lg font-semibold text-[#EBF2FF]/90 max-w-2xl leading-relaxed">
            {aboutDesc}
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <div className="card-premium p-8">
            <div className="w-12 h-12 rounded-[16px] bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center mb-5">
              <Compass size={24} weight="duotone" />
            </div>
            <h2 className="text-xl font-black text-[#0F172A]">Our Vision</h2>
            <p className="text-sm font-semibold text-[#475569] leading-relaxed mt-3">{vision}</p>
          </div>
          <div className="card-premium p-8">
            <div className="w-12 h-12 rounded-[16px] bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center mb-5">
              <Target size={24} weight="duotone" />
            </div>
            <h2 className="text-xl font-black text-[#0F172A]">Our Mission</h2>
            <p className="text-sm font-semibold text-[#475569] leading-relaxed mt-3">{mission}</p>
          </div>
        </div>
      </section>

      {/* Statement of Faith */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16 w-full">
        <div className="rounded-[var(--radius-3xl)] bg-gradient-to-br from-[#1E67FC] to-[#0F53D6] p-7 sm:p-8 lg:p-12 text-white relative overflow-hidden">
          <div className="absolute -bottom-20 -right-16 w-[280px] h-[280px] rounded-full bg-[#38BDF8]/25 pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row items-start gap-4 sm:gap-5">
            <div className="w-12 h-12 rounded-[16px] bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <BookOpenText size={24} weight="duotone" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">Statement of Faith</h2>
              <p className="mt-3 text-[15px] font-semibold text-[#EBF2FF]/90 leading-relaxed max-w-3xl">
                {statementOfFaith}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Executive Leadership */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20 w-full">
        <div className="mb-7 sm:mb-8">
          <span className="premium-badge-glass">{leadershipKicker}</span>
          <h2 className="title-rich mt-1">{leadershipTitle}</h2>
          <p className="subtitle-rich mt-3">{leadershipDesc}</p>
        </div>

        {leaders.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {leaders.map((leader, i) => (
              <div key={i} className="card-premium p-0 overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                <div className="aspect-[4/3] bg-[#F4F7FC] overflow-hidden">
                  {leader.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cldImageUrl(leader.photo, 400)}
                      alt={leader.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageSquare size={40} weight="duotone" className="text-[#94A3B8]" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-base sm:text-lg font-black text-[#0F172A]">{leader.name}</h3>
                  <p className="text-xs font-extrabold text-[#1E67FC] uppercase tracking-wider mt-1.5">{leader.role}</p>
                  {leader.profile && <p className="text-[13px] font-semibold text-[#475569] mt-2 leading-relaxed line-clamp-2">{leader.profile}</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card-premium p-10 text-center">
            <p className="text-sm font-bold text-[#94A3B8]">Our executive team will be listed here soon.</p>
          </div>
        )}
      </section>

      <WhatsAppWidget />
      <SiteFooter footer={footer} branding={branding} />
    </div>
  );
}
