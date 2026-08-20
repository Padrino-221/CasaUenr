"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SignIn, List, X } from "@phosphor-icons/react";

interface NavLink {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

const FALLBACK_LINKS: NavLink[] = [
  { label: "About", href: "/about" },
  { label: "Ministries", href: "/ministries" },
  { label: "Events", href: "/events" },
  { label: "Gallery", href: "/gallery" },
  { label: "Give", href: "/give" },
  { label: "Contact", href: "/contact" },
];

function isNavLinkArray(arr: unknown[]): arr is NavLink[] {
  return arr.length > 0 && typeof arr[0] === "object" && arr[0] !== null && "label" in arr[0] && "href" in arr[0];
}

export default function SiteNav({ navLinks, branding }: { navLinks?: unknown[]; branding?: Record<string, unknown> }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const rawLinks = navLinks && navLinks.length > 0 ? navLinks : FALLBACK_LINKS;
  const links: NavLink[] = isNavLinkArray(rawLinks) ? rawLinks : FALLBACK_LINKS;
  const name = (branding?.siteName as string) || "CASA UENR";
  const logo = (branding?.logo as string) || "/logo.png";

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0]/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 min-w-0">
          <Image
            src={logo}
            alt={`${name} Logo`}
            width={36}
            height={36}
            className="rounded-full border border-[#E2E8F0] shrink-0 object-cover"
            priority
          />
          <span className="text-sm font-black text-[#0F172A] tracking-tight leading-none truncate">
            {name}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-[var(--radius-md)] text-[13px] font-bold transition-all ${
                  active
                    ? "bg-[var(--primary-light)] text-[var(--primary)]"
                    : "text-[#475569] hover:bg-[#F4F7FC] hover:text-[#0F172A]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-[var(--primary)] bg-[var(--primary-light)] px-3 sm:px-4 py-2.5 rounded-full border border-[var(--primary)]/20 hover:bg-[var(--primary)] hover:text-white transition-all"
          >
            <SignIn size={13} weight="bold" />
            <span>Join Us</span>
          </Link>
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden w-10 h-10 rounded-[14px] bg-[#F4F7FC] text-[#0F172A] flex items-center justify-center hover:bg-[var(--primary-light)] active:bg-[var(--primary-light)] transition-colors"
            aria-label={open ? "Close menu" : "Open menu"}
            type="button"
          >
            {open ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden border-t border-[#E2E8F0]/70 bg-white px-4 py-4 space-y-1">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`block px-4 py-3.5 rounded-[var(--radius-md)] text-[15px] font-bold transition-colors ${
                  active
                    ? "bg-[var(--primary-light)] text-[var(--primary)]"
                    : "text-[#0F172A] hover:bg-[#F4F7FC]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            className="block px-4 py-3.5 rounded-[var(--radius-md)] text-[15px] font-extrabold text-[var(--primary)] bg-[var(--primary-light)] border border-[var(--primary)]/20 hover:bg-[var(--primary)] hover:text-white transition-colors"
          >
            Join Us
          </Link>
        </nav>
      )}
    </header>
  );
}
