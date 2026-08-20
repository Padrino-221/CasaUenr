import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Newspaper } from "@phosphor-icons/react/dist/ssr";
import { db } from "@/lib/prisma";
import { cldImageUrl } from "@/lib/cloudinary";
import { getSiteSections } from "@/lib/site-content";
import { SITE_URL } from "@/lib/site-url";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import WhatsAppWidget from "@/components/site/WhatsAppWidget";
import DesignTokens from "@/components/site/DesignTokens";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await db.article.findUnique({
    where: { slug, status: "PUBLISHED" },
    select: {
      title: true,
      excerpt: true,
      coverImage: true,
      publishedAt: true,
      authorName: true,
    },
  });
  if (!article) return { title: "Article Not Found", robots: { index: false } };

  const ogImage = article.coverImage
    ? cldImageUrl(article.coverImage, 1200)
    : `${SITE_URL}/logo.png`;

  return {
    title: article.title,
    description: article.excerpt ?? undefined,
    alternates: { canonical: `/news/${slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt ?? undefined,
      url: `${SITE_URL}/news/${slug}`,
      publishedTime: article.publishedAt?.toISOString(),
      authors: article.authorName ? [article.authorName] : undefined,
      images: [{ url: ogImage, width: 1200, height: 630, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt ?? undefined,
      images: [ogImage],
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const [article, sections, otherArticles] = await Promise.all([
    db.article.findUnique({
      where: { slug, status: "PUBLISHED" },
      select: {
        id: true, title: true, slug: true, excerpt: true, content: true,
        coverImage: true, category: true, publishedAt: true, createdAt: true,
        authorName: true, author: { select: { name: true } },
      },
    }),
    getSiteSections(),
    db.article.findMany({
      where: { status: "PUBLISHED", id: { not: "" } },
      orderBy: { publishedAt: "desc" },
      take: 6,
      select: { id: true, title: true, slug: true, category: true, publishedAt: true, createdAt: true },
    }),
  ]);

  if (!article) notFound();

  const relatedArticles = otherArticles.filter((a) => a.id !== article.id).slice(0, 5);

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
          <div className="mb-6">
            <Link href="/news" className="inline-flex items-center gap-2 text-xs font-bold text-white/70 hover:text-white transition-colors">
              <ArrowLeft size={14} weight="bold" />
              <span>Back to News</span>
            </Link>
          </div>
          {article.category && (
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] bg-white/10 border border-white/15 backdrop-blur-md px-3.5 sm:px-4 py-2.5 rounded-full">
              {article.category}
            </span>
          )}
          <h1 className="mt-5 text-[1.75rem] sm:text-3xl lg:text-4xl font-black tracking-tight leading-[1.15]">
            {article.title}
          </h1>
          <div className="flex items-center gap-3 mt-4 text-sm font-semibold text-[#EBF2FF]/80">
            {article.authorName ? <span>By {article.authorName}</span> : article.author?.name ? <span>By {article.author.name}</span> : null}
            <span>·</span>
            <span>
              {article.publishedAt
                ? new Date(article.publishedAt).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })
                : new Date(article.createdAt).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}
            </span>
          </div>
        </div>
      </section>

      {/* Article content */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full flex-1">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-12">
          {/* Main article */}
          <article className="prose prose-slate max-w-none lg:flex-1 min-w-0">
            <div
              className="article-content text-[15px] sm:text-lg font-medium text-[#475569] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          </article>

          {/* Aside — other news */}
          {relatedArticles.length > 0 && (
            <aside className="lg:w-80 shrink-0">
              <div className="lg:sticky lg:top-8">
                <h3 className="text-xs font-black uppercase tracking-widest text-[#0F172A] mb-5 flex items-center gap-2">
                  <Newspaper size={16} weight="duotone" className="text-[#1E67FC]" />
                  Other News
                </h3>
                <div className="space-y-4">
                  {relatedArticles.map((a) => (
                    <Link
                      key={a.id}
                      href={`/news/${a.slug}`}
                      className="block p-4 rounded-[14px] border border-[#E2E8F0] hover:border-[#1E67FC]/30 hover:bg-[#F8FAFC] transition-all group"
                    >
                      {a.category && (
                        <span className="text-[9px] font-black uppercase tracking-wider text-[#1E67FC]">
                          {a.category}
                        </span>
                      )}
                      <h4 className="text-sm font-bold text-[#0F172A] mt-1 leading-snug group-hover:text-[#1E67FC] transition-colors line-clamp-2">
                        {a.title}
                      </h4>
                      <span className="text-[11px] font-semibold text-[#94A3B8] mt-2 block">
                        {a.publishedAt
                          ? new Date(a.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
                          : new Date(a.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* Back link */}
        <div className="mt-12 pt-8 border-t border-[#E2E8F0]">
          <Link href="/news" className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-[#1E67FC] hover:text-[#0F53D6] transition-colors group">
            <ArrowLeft size={14} weight="bold" className="transition-transform group-hover:-translate-x-1" />
            <span>Back to All Articles</span>
          </Link>
        </div>
      </section>

      <WhatsAppWidget />
      <SiteFooter footer={footer} branding={branding} />
    </div>
  );
}
