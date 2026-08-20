import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Clock,
  ChatCircleDots,
  BookOpenText,
  MusicNotes,
  UsersThree,
  HandsPraying,
  HandCoins,
  Flame,
  GraduationCap,
  Sparkle,
  Compass,
  Images,
} from "@phosphor-icons/react/dist/ssr";
import * as AllIcons from "@phosphor-icons/react/dist/ssr";
import { db } from "@/lib/prisma";
import { getSiteSections } from "@/lib/site-content";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import WhatsAppWidget from "@/components/site/WhatsAppWidget";
import DesignTokens from "@/components/site/DesignTokens";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { cldImageUrl } from "@/lib/cloudinary";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Christ Apostolic Students & Associates — University of Energy and Natural Resources",
  description:
    "CASA UENR is a vibrant Christian community of students and associates at the University of Energy and Natural Resources, Sunyani. Join our services, ministries, and campus fellowship.",
  alternates: { canonical: "/" },
};

export const dynamic = "force-dynamic";

const ICON_MAP: Record<string, React.ElementType> = new Proxy({} as Record<string, React.ElementType>, {
  get(_target, prop: string) {
    return (AllIcons as Record<string, React.ElementType>)[prop] || BookOpenText;
  },
});

const FEATURE_COLORS: Record<string, string> = {
  blue: "bg-[#EBF2FF] text-[#1E67FC]",
  purple: "bg-[#F3E8FF] text-[#8B5CF6]",
  orange: "bg-[#FFEFEA] text-[#FF5A1F]",
  green: "bg-[#ECFDF5] text-[#10B981]",
};

const CTA_COLORS: Record<string, { bg: string; border: string; hover: string }> = {
  primary: { bg: "bg-[#1E67FC]", border: "border-[#0F53D6]", hover: "group-hover:text-[#1E67FC]" },
  purple: { bg: "bg-[#8B5CF6]", border: "border-[#7C3AED]", hover: "group-hover:text-[#8B5CF6]" },
  orange: { bg: "bg-[#FF5A1F]", border: "border-[#E04E1A]", hover: "group-hover:text-[#FF5A1F]" },
};

const CTA_ICONS = [UsersThree, HandsPraying, HandCoins];

export default async function Home() {
  const [articles, sections] = await Promise.all([
    db.article.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
    getSiteSections(),
  ]);

  const hero = sections.hero as Record<string, unknown>;
  const home = sections.home as Record<string, unknown>;
  const pillars = sections.pillars as Record<string, unknown>;
  const about = sections.about as Record<string, unknown>;
  const flow = sections.flow as Record<string, unknown>;
  const branding = sections.branding as Record<string, unknown>;
  const colors = sections.colors as Record<string, string> | undefined;
  const fonts = sections.fonts as Record<string, string> | undefined;
  const styles = sections.styles as Record<string, unknown> | undefined;
  const footer = sections.footer as Record<string, unknown>;

  const heroTitle = Array.isArray(hero?.title) ? (hero.title as string[]).join(" ") : (hero?.title as string) || "A Home Away From Home";
  const heroDesc = (hero?.description as string) || "A vibrant Christian community at the University of Energy and Natural Resources, Sunyani.";
  const heroCta = hero?.cta as Record<string, string> | undefined;
  const heroCtaSecondary = hero?.ctaSecondary as Record<string, string> | undefined;
  const heroImage = (hero?.image as string) || "";
  const bentoImage1 = (hero?.bentoImage1 as string) || "";
  const bentoImage2 = (hero?.bentoImage2 as string) || "";

  const quickAccess = (home?.quickAccess as { label: string; value: string; sub: string }[]) || [];
  const homeCtas = (home?.ctas as { label: string; sub: string; href: string; color: string }[]) || [];
  const featureGrid = (home?.featureGrid as { label: string; desc: string; color: string }[]) || [];
  const visitingCta = (home?.visitingCta as { title: string; description: string; ctaLabel: string; ctaHref: string }) || { title: "", description: "", ctaLabel: "", ctaHref: "" };

  const pillarKicker = (pillars?.kicker as string) || "What we stand for";
  const pillarTitle = (pillars?.title as string) || "Core Impact Pillars";
  const pillarItems = (pillars?.items as Record<string, unknown>[]) || [];

  const aboutKicker = (about?.kicker as string) || "Who We Are";
  const aboutTitle = (about?.title as string) || "Who We Are";
  const aboutDesc = (about?.description as string) || "CASA UENR is more than just a church service; we are a vibrant community of young believers anchored in prayer, the uncompromised Word of God, and genuine fellowship.";

  const navLinks = (flow?.navGroups as Record<string, unknown>[]) || [];

  return (
    <div className="min-h-screen flex flex-col">
      <DesignTokens colors={colors} fonts={fonts} styles={styles} />
      <SiteNav navLinks={navLinks} branding={branding} />

      {/* Hero — Bento Split */}
      <section className="relative overflow-hidden bg-[#1E67FC]">
        {/* Ambient glow */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-[#38BDF8]/20 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-white/10 blur-[100px] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Left — Text */}
            <div className="text-white">
              <h1 className="hero-title text-[2.5rem] sm:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tight leading-[0.95]">
                {heroTitle.split(" ").map((word, i) => {
                  const isHighlight = i === 0 || word.toLowerCase() === "home";
                  return (
                    <span key={i} className={isHighlight ? "text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70" : ""}>
                      {word}{" "}
                    </span>
                  );
                })}
              </h1>
              <p className="hero-desc mt-6 text-[0.9375rem] sm:text-lg font-medium text-white/70 max-w-lg leading-relaxed">
                {heroDesc}
              </p>
              <div className="hero-ctas flex flex-wrap gap-3 mt-8">
                {heroCta?.href && (
                  <Link
                    href={heroCta.href}
                    className="inline-flex items-center gap-2.5 bg-white text-[#1E67FC] font-extrabold text-xs sm:text-sm uppercase tracking-widest py-4 px-7 rounded-2xl hover:bg-white/90 transition-all group border border-white/40"
                  >
                    <span>{heroCta.label || "Join Us"}</span>
                    <ArrowRight size={14} weight="bold" className="transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
                {heroCtaSecondary?.href && (
                  <Link
                    href={heroCtaSecondary.href}
                    className="inline-flex items-center gap-2.5 bg-white/15 border border-white/20 text-white font-extrabold text-xs sm:text-sm uppercase tracking-widest py-4 px-7 rounded-2xl hover:bg-white/20 transition-all"
                  >
                    <MusicNotes size={16} weight="bold" />
                    <span>{heroCtaSecondary.label || "Our Programs"}</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Right — Bento Grid */}
            <div className="hero-bento relative">
              <div className="grid grid-cols-2 gap-3 sm:gap-4" style={{ gridTemplateRows: "auto 1fr" }}>
                {/* Main image — spans 2 cols */}
                <div className="col-span-2 relative rounded-3xl overflow-hidden aspect-[16/9] sm:aspect-[2/1] bg-white/10 border border-white/15">
                  {heroImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cldImageUrl(heroImage, 1200)}
                      alt={heroTitle}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Images size={40} weight="duotone" className="text-white/30" />
                    </div>
                  )}
                </div>

                {/* Image cards */}
                <div className="relative rounded-3xl bg-white/10 border border-white/15 min-h-[160px] overflow-hidden">
                  {bentoImage1 ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cldImageUrl(bentoImage1, 600)} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Images size={28} weight="duotone" className="text-white/30" />
                    </div>
                  )}
                </div>
                <div className="relative rounded-3xl bg-white/10 border border-white/15 min-h-[160px] overflow-hidden">
                  {bentoImage2 ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cldImageUrl(bentoImage2, 600)} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Images size={28} weight="duotone" className="text-white/30" />
                    </div>
                  )}
                </div>
              </div>

              {/* Floating accent */}
              <div className="hero-sparkle absolute -top-6 -right-6 w-24 h-24 rounded-3xl bg-white/10 border border-white/15 backdrop-blur-sm hidden lg:flex items-center justify-center rotate-12">
                <Sparkle size={28} weight="fill" className="text-white/60" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Bar */}
      {quickAccess.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-5 sm:-mt-10 relative z-20">
          <ScrollReveal>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              {quickAccess.map((q, i) => {
                const icons = [MapPin, Clock, ChatCircleDots];
                const Icon = icons[i % icons.length];
                return (
                  <div key={q.label} className="card-premium p-5 sm:p-6 !flex-row !items-center gap-4">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[16px] bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center shrink-0">
                      <Icon size={22} weight="duotone" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-black uppercase tracking-wider text-[#94A3B8] block">{q.label}</span>
                      <p className="text-[15px] font-black text-[#0F172A] mt-0.5 leading-tight">{q.value}</p>
                      <p className="text-xs font-semibold text-[#94A3B8] mt-0.5">{q.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </section>
      )}

      {/* Instant Action CTAs */}
      {homeCtas.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full">
          <ScrollReveal>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {homeCtas.map((cta, i) => {
                const colors = CTA_COLORS[cta.color] || CTA_COLORS.primary;
                const Icon = CTA_ICONS[i % CTA_ICONS.length];
                return (
                  <Link key={cta.label} href={cta.href} className="card-premium p-5 sm:p-6 !flex-row !items-center gap-4 group hover:-translate-y-0.5 !min-h-[76px] sm:!min-h-[84px]">
                    <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-[16px] ${colors.bg} text-white flex items-center justify-center shrink-0 border ${colors.border}`}>
                      <Icon size={22} weight="bold" />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-[15px] font-black text-[#0F172A] ${colors.hover} transition-colors`}>{cta.label}</p>
                      <p className="text-xs font-semibold text-[#94A3B8]">{cta.sub}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </ScrollReveal>
        </section>
      )}

      {/* Who We Are */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-16 sm:pb-24 w-full">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="premium-badge-glass">{aboutKicker}</span>
                <h2 className="title-rich !text-3xl sm:!text-4xl lg:!text-5xl mt-2">
                  {aboutTitle}
                </h2>
              </div>
              <p className="text-[15px] sm:text-lg font-medium text-[#475569] leading-relaxed">
                {aboutDesc}
              </p>
              <div className="pt-2">
                <Link href="/about" className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-[#1E67FC] hover:text-[#0F53D6] transition-colors group">
                  <span>Read Our Full Story</span>
                  <ArrowRight size={14} weight="bold" className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {featureGrid.length > 0 && (
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {featureGrid.map((item, i) => {
                  const colorClass = FEATURE_COLORS[item.color] || FEATURE_COLORS.blue;
                  const icons = [Flame, GraduationCap, Compass, Sparkle];
                  const Icon = icons[i % icons.length];
                  return (
                    <div key={item.label} className="card-premium p-6">
                      <div className={`w-10 h-10 rounded-[14px] ${colorClass} flex items-center justify-center shrink-0 mb-4`}>
                        <Icon size={20} weight="duotone" />
                      </div>
                      <h3 className="text-base font-black text-[#0F172A]">{item.label}</h3>
                      <p className="text-[13px] font-semibold text-[#475569] leading-relaxed mt-1.5">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </ScrollReveal>
      </section>

      {/* Impact Pillars */}
      <section className="bg-white border-y border-[#E2E8F0]/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 w-full">
          <ScrollReveal>
            <div className="mb-10 sm:mb-12 text-left">
              <span className="premium-badge-glass">{pillarKicker}</span>
              <h2 className="title-rich !text-3xl">{pillarTitle}</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pillarItems.map((pillar) => {
                const IconComp = ICON_MAP[(pillar.icon as string)] || BookOpenText;
                return (
                  <div key={(pillar.title as string)} className="card-premium p-7">
                    <div className="w-14 h-14 rounded-[18px] bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center mb-4">
                      <IconComp size={26} weight="duotone" />
                    </div>
                    <h3 className="text-lg font-black text-[#0F172A]">{pillar.title as string}</h3>
                    <p className="text-sm font-semibold text-[#475569] leading-relaxed mt-2">{pillar.body as string}</p>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Featured articles */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 pb-14 sm:pb-16 w-full">
        <ScrollReveal>
          <div className="flex items-end justify-between mb-9 sm:mb-10 gap-4">
            <div>
              <span className="premium-badge-glass">Latest News</span>
              <h2 className="title-rich !text-3xl">From the Denomination</h2>
            </div>
            <Link href="/news" className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#1E67FC] hover:text-[#0F53D6] transition-colors group shrink-0">
              View all <ArrowRight size={13} weight="bold" className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {articles.map((article) => (
                <Link key={article.id} href={`/news/${article.slug}`} className="card-premium p-6 group hover:-translate-y-0.5">
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#1E67FC]">{article.category ?? "News"}</span>
                  <h3 className="text-lg font-bold text-[#0F172A] mt-2 leading-snug group-hover:text-[#1E67FC] transition-colors">{article.title}</h3>
                  <p className="text-sm font-semibold text-[#475569] mt-2 leading-relaxed line-clamp-3">{article.excerpt ?? article.content.slice(0, 120)}</p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1E67FC] mt-4">
                    Read more <ArrowRight size={12} weight="bold" className="group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="card-premium p-10 text-center">
              <p className="text-sm font-bold text-[#94A3B8]">News will appear here once published.</p>
            </div>
          )}
        </ScrollReveal>
      </section>

      {/* CTA */}
      {visitingCta.title && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20 w-full">
          <ScrollReveal>
            <div className="rounded-[var(--radius-3xl)] bg-gradient-to-br from-[#1E67FC] to-[#0F53D6] p-7 sm:p-10 lg:p-14 text-white relative overflow-hidden">
              <div className="absolute -bottom-20 -right-16 w-[300px] h-[300px] rounded-full bg-[#38BDF8]/30 pointer-events-none" />
              <div className="relative z-10">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight max-w-2xl">
                  {visitingCta.title}
                </h2>
                <p className="mt-3 text-[#EBF2FF]/90 font-semibold max-w-xl text-sm sm:text-base">
                  {visitingCta.description}
                </p>
                {visitingCta.ctaHref && (
                  <Link href={visitingCta.ctaHref} className="inline-flex items-center gap-2 bg-white text-[#1E67FC] font-extrabold text-sm uppercase tracking-widest py-3.5 sm:py-4 px-6 sm:px-7 rounded-full mt-6 sm:mt-7 border-2 border-white/40 hover:bg-slate-50 transition-all">
                    {visitingCta.ctaLabel || "I'm New Here"}
                  </Link>
                )}
              </div>
            </div>
          </ScrollReveal>
        </section>
      )}

      <WhatsAppWidget />
      <SiteFooter footer={footer} branding={branding} />
    </div>
  );
}
