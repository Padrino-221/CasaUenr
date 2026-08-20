import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Newspaper } from "@phosphor-icons/react/dist/ssr";
import { db } from "@/lib/prisma";
import { getSiteSections } from "@/lib/site-content";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import WhatsAppWidget from "@/components/site/WhatsAppWidget";
import DesignTokens from "@/components/site/DesignTokens";

export const metadata: Metadata = {
  title: "News & Articles",
  description:
    "Stay up to date with CASA UENR — announcements, testimonies, devotionals, and articles from Christ Apostolic Students & Associates at UENR Sunyani.",
  alternates: { canonical: "/news" },
};

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const [articles, sections] = await Promise.all([
    db.article.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 24,
    }),
    getSiteSections(),
  ]);

  const flow = sections.flow as Record<string, unknown>;
  const branding = sections.branding as Record<string, unknown>;
  const colors = sections.colors as Record<string, string> | undefined;
  const fonts = sections.fonts as Record<string, string> | undefined;
  const styles = sections.styles as Record<string, unknown> | undefined;
  const footer = sections.footer as Record<string, unknown>;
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
          <span className="inline-flex items-center gap-2 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.25em] bg-white/10 border border-white/15 backdrop-blur-md px-3 sm:px-4 py-2 rounded-full">
            News & Articles
          </span>
          <h1 className="mt-5 text-[2rem] sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.1] max-w-3xl">
            From the Denomination
          </h1>
          <p className="mt-4 text-[0.9375rem] sm:text-lg font-semibold text-[#EBF2FF]/90 max-w-2xl leading-relaxed">
            Stay updated with the latest news, devotionals, and reports from CASA UENR.
          </p>
        </div>
      </section>

      {/* Articles grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full flex-1">
        {articles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <Link key={article.id} href={`/news/${article.slug}`} className="card-premium p-6 group hover:-translate-y-0.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#1E67FC]">{article.category ?? "News"}</span>
                <h2 className="text-lg font-bold text-[#0F172A] mt-2 leading-snug group-hover:text-[#1E67FC] transition-colors">{article.title}</h2>
                <p className="text-[15px] font-semibold text-[#475569] mt-2 leading-relaxed line-clamp-3">{article.excerpt ?? article.content.slice(0, 150)}</p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs font-bold text-[#94A3B8]">
                    {article.publishedAt
                      ? new Date(article.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
                      : new Date(article.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1E67FC]">
                    Read <ArrowRight size={12} weight="bold" className="group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card-premium p-10 text-center max-w-xl mx-auto py-14">
            <div className="w-12 h-12 rounded-full bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center mx-auto mb-4">
              <Newspaper size={22} weight="duotone" />
            </div>
            <h3 className="text-base font-black text-[#0F172A]">No articles published yet</h3>
            <p className="text-xs font-semibold text-[#475569] mt-2 max-w-sm mx-auto leading-relaxed">
              Articles and news from the denomination will appear here once published by the admin team.
            </p>
          </div>
        )}
      </section>

      <WhatsAppWidget />
      <SiteFooter footer={footer} branding={branding} />
    </div>
  );
}
