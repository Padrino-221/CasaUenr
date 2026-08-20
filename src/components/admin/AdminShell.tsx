"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import type { Role } from "@prisma/client";
import {
  SignOut,
  Church,
  UsersThree,
  List,
  X,
  HandCoins,
  ChartLineUp,
  UserSquare,
  User,
  GraduationCap,
  Gear,
  Newspaper,
  CalendarBlank,
  Images,
  EnvelopeSimple,
  SpinnerGap,
  ShieldCheck,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: Role[];
  match: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  // Regional Admin
  {
    label: "Dashboard",
    href: "/admin/regional",
    icon: ChartLineUp,
    roles: ["REGIONAL_ADMIN"],
    match: (p) => p === "/admin/regional",
  },
  {
    label: "Members",
    href: "/admin/members",
    icon: UserSquare,
    roles: ["REGIONAL_ADMIN"],
    match: (p) => p.startsWith("/admin/members"),
  },
  {
    label: "Attendance",
    href: "/admin/regional/attendance",
    icon: UsersThree,
    roles: ["REGIONAL_ADMIN"],
    match: (p) => p.startsWith("/admin/regional/attendance"),
  },
  {
    label: "Calendar",
    href: "/admin/calendar",
    icon: GraduationCap,
    roles: ["REGIONAL_ADMIN"],
    match: (p) => p.startsWith("/admin/calendar"),
  },
  {
    label: "Finance",
    href: "/admin/finance",
    icon: HandCoins,
    roles: ["REGIONAL_ADMIN"],
    match: (p) => p.startsWith("/admin/finance"),
  },
  {
    label: "Reports",
    href: "/admin/reports",
    icon: ChartLineUp,
    roles: ["REGIONAL_ADMIN"],
    match: (p) => p.startsWith("/admin/reports"),
  },
  {
    label: "Audit Logs",
    href: "/admin/logs",
    icon: ShieldCheck,
    roles: ["REGIONAL_ADMIN"],
    match: (p) => p.startsWith("/admin/logs"),
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Gear,
    roles: ["REGIONAL_ADMIN"],
    match: (p) => p.startsWith("/admin/settings"),
  },

  // Local Admin
  {
    label: "Dashboard",
    href: "/admin/local",
    icon: Church,
    roles: ["LOCAL_ADMIN"],
    match: (p) => p === "/admin/local",
  },
  {
    label: "Members",
    href: "/admin/members",
    icon: UserSquare,
    roles: ["LOCAL_ADMIN"],
    match: (p) => p.startsWith("/admin/members"),
  },
  {
    label: "Attendance",
    href: "/admin/attendance",
    icon: UsersThree,
    roles: ["LOCAL_ADMIN"],
    match: (p) => p.startsWith("/admin/attendance"),
  },
  {
    label: "Calendar",
    href: "/admin/calendar",
    icon: GraduationCap,
    roles: ["LOCAL_ADMIN"],
    match: (p) => p.startsWith("/admin/calendar"),
  },
  {
    label: "Finance",
    href: "/admin/finance",
    icon: HandCoins,
    roles: ["LOCAL_ADMIN"],
    match: (p) => p.startsWith("/admin/finance"),
  },
  {
    label: "Reports",
    href: "/admin/reports",
    icon: ChartLineUp,
    roles: ["LOCAL_ADMIN"],
    match: (p) => p.startsWith("/admin/reports"),
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Gear,
    roles: ["LOCAL_ADMIN"],
    match: (p) => p.startsWith("/admin/settings"),
  },

  // Content Manager
  {
    label: "Dashboard",
    href: "/admin/content",
    icon: ChartLineUp,
    roles: ["CONTENT_MANAGER"],
    match: (p) => p === "/admin/content",
  },
  {
    label: "Articles",
    href: "/admin/articles",
    icon: Newspaper,
    roles: ["CONTENT_MANAGER"],
    match: (p) => p.startsWith("/admin/articles"),
  },
  {
    label: "Events",
    href: "/admin/events",
    icon: CalendarBlank,
    roles: ["CONTENT_MANAGER"],
    match: (p) => p.startsWith("/admin/events"),
  },
  {
    label: "Gallery",
    href: "/admin/gallery",
    icon: Images,
    roles: ["CONTENT_MANAGER"],
    match: (p) => p.startsWith("/admin/gallery"),
  },
  {
    label: "Inbox",
    href: "/admin/inbox",
    icon: EnvelopeSimple,
    roles: ["CONTENT_MANAGER"],
    match: (p) => p.startsWith("/admin/inbox"),
  },
];

const ROLE_LABEL: Record<Role, string> = {
  REGIONAL_ADMIN: "Regional Admin",
  LOCAL_ADMIN: "Local Admin",
  CONTENT_MANAGER: "Content Manager",
};

export default function AdminShell({
  user,
  children,
}: {
  user: { name: string | null; email: string | null; role: Role };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-[#0F53D6] bg-gradient-to-b from-[#1E67FC] to-[#0F53D6] sticky top-0 h-screen">
        <div className="px-6 pt-7 pb-6">
          <Link href="/" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="CASA UENR logo"
              className="w-9 h-9 rounded-[14px] object-cover border border-white/20 bg-white"
            />
            <div>
              <span className="block text-sm font-black text-white tracking-tight leading-none">
                CASA UENR
              </span>
              <span className="block text-[9px] font-black uppercase tracking-[0.2em] text-white/60 mt-1">
                Management
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto no-scrollbar">
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-[var(--radius-md)] text-[13px] font-bold transition-all",
                  active
                    ? "bg-white text-[#1E67FC] border border-white/20"
                    : "text-white/80 hover:bg-white/15 hover:text-white"
                )}
              >
                <Icon size={18} weight={active ? "fill" : "duotone"} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/15">
          <div className="px-3.5 py-3 mb-2">
            <p className="text-[13px] font-bold text-white leading-tight truncate">
              {user.name ?? "Admin"}
            </p>
            <p className="text-[11px] font-semibold text-white/60 truncate">
              {ROLE_LABEL[user.role]}
            </p>
          </div>
          <Link
            href="/admin/profile"
            className={cn(
              "flex items-center gap-3 px-3.5 py-2.5 rounded-[var(--radius-md)] text-[13px] font-bold transition-all",
              pathname === "/admin/profile"
                ? "bg-white text-[#1E67FC] border border-white/20"
                : "text-white/80 hover:bg-white/15 hover:text-white"
            )}
          >
            <User size={18} weight={pathname === "/admin/profile" ? "fill" : "duotone"} />
            <span>Profile</span>
          </Link>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[var(--radius-md)] text-[13px] font-bold text-white/80 hover:bg-white/15 hover:text-white transition-all disabled:opacity-50"
          >
            {signingOut ? <SpinnerGap size={18} weight="bold" className="animate-spin" /> : <SignOut size={18} weight="duotone" />}
            <span>{signingOut ? "Signing out…" : "Sign out"}</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <header className="md:hidden sticky top-0 z-20 bg-white/85 backdrop-blur-xl border-b border-[#E2E8F0] px-4 py-3">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="CASA UENR logo"
                className="w-8 h-8 rounded-[12px] object-cover border border-black/5 bg-white"
              />
              <span className="text-sm font-black text-[#0F172A]">CASA UENR</span>
            </Link>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="p-2 rounded-[10px] text-[#475569] hover:bg-[#F4F7FC] transition-all"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
              >
                {mobileOpen ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
              </button>
              <button
                onClick={handleSignOut}
                disabled={signingOut}
                className="p-2 rounded-[10px] text-[#475569] hover:bg-[#F4F7FC] transition-all disabled:opacity-50"
                aria-label="Sign out"
              >
                {signingOut ? <SpinnerGap size={18} weight="bold" className="animate-spin" /> : <SignOut size={18} weight="duotone" />}
              </button>
            </div>
          </div>

          {/* Mobile nav */}
          {mobileOpen && (
            <nav className="pt-3 pb-1 space-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-3 rounded-[var(--radius-md)] text-[14px] font-bold transition-all",
                      active
                        ? "bg-[#1E67FC] text-white"
                        : "text-[#475569] hover:bg-[#F4F7FC]"
                    )}
                  >
                    <Icon size={18} weight={active ? "fill" : "duotone"} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <p className="px-3.5 pt-3 text-[10px] font-black uppercase tracking-widest text-[#94A3B8]">
                {ROLE_LABEL[user.role]}
              </p>
            </nav>
          )}
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-8 lg:py-10 w-full max-w-[1400px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
