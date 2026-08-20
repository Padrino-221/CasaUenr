import Link from "next/link";
import {
  Newspaper,
  CalendarBlank,
  Images,
  EnvelopeSimple,
  ArrowRight,
} from "@phosphor-icons/react/dist/ssr";
import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";

export const metadata = { title: "Content Dashboard" };

export default async function ContentDashboard() {
  const user = await requireRoles(["CONTENT_MANAGER"]);

  const [articlesCount, publishedArticles, eventsCount, mediaCount, unreadMessages] = await Promise.all([
    db.article.count({
      where: user.regionId
        ? { regionId: user.regionId }
        : user.churchId
        ? { churchId: user.churchId }
        : {},
    }),
    db.article.count({
      where: {
        status: "PUBLISHED",
        ...(user.regionId
          ? { regionId: user.regionId }
          : user.churchId
          ? { churchId: user.churchId }
          : {}),
      },
    }),
    db.event.count({
      where: user.regionId
        ? { regionId: user.regionId }
        : user.churchId
        ? { churchId: user.churchId }
        : {},
    }),
    db.mediaItem.count({
      where: user.regionId
        ? { regionId: user.regionId }
        : user.churchId
        ? { churchId: user.churchId }
        : {},
    }),
    db.contactMessage.count({ where: { status: "NEW" } }),
  ]);

  const stats = [
    {
      label: "Total Articles",
      value: articlesCount,
      sub: `${publishedArticles} published`,
      icon: Newspaper,
      href: "/admin/articles",
      color: "bg-[#1E67FC]",
      ring: "ring-[#1E67FC]/15",
    },
    {
      label: "Events",
      value: eventsCount,
      sub: "Scheduled",
      icon: CalendarBlank,
      href: "/admin/events",
      color: "bg-[#8B5CF6]",
      ring: "ring-[#8B5CF6]/15",
    },
    {
      label: "Gallery Photos",
      value: mediaCount,
      sub: "Uploaded",
      icon: Images,
      href: "/admin/gallery",
      color: "bg-[#10B981]",
      ring: "ring-[#10B981]/15",
    },
    {
      label: "Unread Messages",
      value: unreadMessages,
      sub: "In inbox",
      icon: EnvelopeSimple,
      href: "/admin/inbox",
      color: "bg-[#FF5A1F]",
      ring: "ring-[#FF5A1F]/15",
    },
  ];

  const quickLinks = [
    { label: "Write New Article", href: "/admin/articles/new", icon: Newspaper },
    { label: "Create Event", href: "/admin/events/new", icon: CalendarBlank },
    { label: "Upload Photos", href: "/admin/gallery", icon: Images },
    { label: "Check Inbox", href: "/admin/inbox", icon: EnvelopeSimple },
  ];

  return (
    <div className="space-y-8 stagger-fade-in">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#1E67FC] block mb-2">
              Content Manager
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">
              Content Dashboard
            </h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">
              Manage articles, events, gallery, and messages
            </p>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href} className="card-premium p-5 group hover:-translate-y-0.5 transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-11 h-11 rounded-[14px] ${stat.color} text-white flex items-center justify-center ring-4 ${stat.ring}`}>
                  <Icon size={20} weight="bold" />
                </div>
                <ArrowRight size={14} className="text-[#94A3B8] group-hover:text-[#1E67FC] group-hover:translate-x-0.5 transition-all" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">{stat.label}</span>
              <div className="flex items-baseline gap-2 mt-1">
                <h3 className="text-2xl font-black text-[#0F172A]">{stat.value}</h3>
                <span className="text-[10px] font-bold text-[#94A3B8]">{stat.sub}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="card-premium p-6">
        <h3 className="text-sm font-black text-[#0F172A] uppercase tracking-widest mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.label}
                href={link.href}
                className="flex items-center gap-3 px-4 py-3 rounded-[14px] bg-[#F4F7FC] hover:bg-[#EBF2FF] border border-transparent hover:border-[#1E67FC]/20 transition-all group"
              >
                <Icon size={18} weight="duotone" className="text-[#1E67FC] shrink-0" />
                <span className="text-sm font-bold text-[#0F172A] group-hover:text-[#1E67FC] transition-colors">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>


    </div>
  );
}
