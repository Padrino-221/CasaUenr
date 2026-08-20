import type { Metadata } from "next";
import { Images, ImageSquare } from "@phosphor-icons/react/dist/ssr";
import { db } from "@/lib/prisma";
import { getSiteSections } from "@/lib/site-content";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import WhatsAppWidget from "@/components/site/WhatsAppWidget";
import DesignTokens from "@/components/site/DesignTokens";
import GalleryGrid from "@/components/site/GalleryGrid";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Moments from CASA UENR fellowship and activities — worship services, crusades, and campus life at the University of Energy and Natural Resources, Sunyani.",
  alternates: { canonical: "/gallery" },
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const [media, sections] = await Promise.all([
    db.mediaItem.findMany({
      orderBy: { createdAt: "desc" },
      take: 48,
    }),
    getSiteSections(),
  ]);

  const gallery = sections.gallery as Record<string, unknown>;
  const flow = sections.flow as Record<string, unknown>;
  const branding = sections.branding as Record<string, unknown>;
  const colors = sections.colors as Record<string, string> | undefined;
  const fonts = sections.fonts as Record<string, string> | undefined;
  const styles = sections.styles as Record<string, unknown> | undefined;
  const footer = sections.footer as Record<string, unknown>;

  const galleryKicker = (gallery?.kicker as string) || "Gallery";
  const galleryTitle = (gallery?.title as string) || "Moments From Our Community";
  const galleryDesc = (gallery?.description as string) || "Services, all-nights, crusades, and fellowship — captured as they happen.";
  const navLinks = (flow?.navGroups as Record<string, unknown>[]) || [];

  return (
    <div className="min-h-screen flex flex-col">
      <DesignTokens colors={colors} fonts={fonts} styles={styles} />
      <SiteNav navLinks={navLinks} branding={branding} />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1E67FC] via-[#1358E2] to-[#0F53D6]" />
        <div className="absolute -bottom-16 -right-8 sm:-bottom-32 sm:-right-20 w-[160px] h-[160px] sm:w-[360px] sm:h-[360px] rounded-full bg-[#38BDF8]/40 pointer-events-none" />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 lg:py-24 text-white">
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] bg-white/10 border border-white/15 backdrop-blur-md px-3.5 sm:px-4 py-2.5 rounded-full">
            {galleryKicker}
          </span>
          <h1 className="mt-5 text-[2rem] sm:text-4xl lg:text-5xl font-black tracking-tight leading-[0.92] max-w-3xl">
            {galleryTitle}
          </h1>
          <p className="mt-4 text-[0.9375rem] sm:text-lg font-semibold text-[#EBF2FF]/90 max-w-2xl leading-relaxed">
            {galleryDesc}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full flex-1">
        {media.length > 0 ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#94A3B8]">All Memories ({media.length})</span>
              <span className="text-[10px] font-bold text-[#1E67FC] bg-[#EBF2FF] px-2.5 py-1 rounded-full flex items-center gap-1.5">
                <ImageSquare size={12} weight="fill" />Latest Uploads
              </span>
            </div>
            <GalleryGrid
              items={media.map((item) => ({
                id: item.id,
                title: item.title,
                publicId: item.publicId,
                url: item.url,
                createdAt: item.createdAt.toISOString(),
              }))}
            />
          </div>
        ) : (
          <div className="card-premium p-10 text-center max-w-xl mx-auto py-14">
            <div className="w-12 h-12 rounded-full bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center mx-auto mb-4">
              <Images size={22} weight="duotone" />
            </div>
            <h3 className="text-base font-black text-[#0F172A]">Gallery is empty</h3>
            <p className="text-xs font-semibold text-[#475569] mt-2 max-w-xs mx-auto leading-relaxed">Photos and memories of our weekly student services and crusades will show up here soon.</p>
          </div>
        )}
      </section>

      <WhatsAppWidget />
      <SiteFooter footer={footer} branding={branding} />
    </div>
  );
}
