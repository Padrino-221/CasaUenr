import Link from "next/link";
import Image from "next/image";

interface FooterData {
  brandHeading?: string;
  brandDescription?: string;
  serviceTimes?: { name: string; detail: string }[];
  social?: { label: string; href: string }[];
  explore?: { label: string; href: string }[];
}

interface Branding {
  logo?: string;
  siteName?: string;
}

export default function SiteFooter({ footer, branding }: { footer?: FooterData; branding?: Branding }) {
  const name = branding?.siteName || "CASA UENR";
  const logo = branding?.logo || "/logo.png";
  const description = footer?.brandDescription || "Christ Apostolic Students & Associates — raising a generation of Spirit-filled leaders at UENR.";
  const exploreLinks = footer?.explore || [
    { label: "About Us", href: "/about" },
    { label: "Ministries", href: "/ministries" },
    { label: "Events", href: "/events" },
    { label: "Gallery", href: "/gallery" },
  ];

  return (
    <footer className="border-t border-[var(--primary-hover)] bg-gradient-to-b from-[var(--primary)] to-[var(--primary-hover)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3 mb-4">
            <Image
              src={logo}
              alt={`${name} Logo`}
              width={44}
              height={44}
              className="rounded-full border border-white/20 object-cover shrink-0"
            />
            <div>
              <p className="text-sm font-black text-white leading-tight">{name}</p>
              <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mt-0.5">University Church</p>
            </div>
          </div>
          <p className="text-xs font-semibold text-white/80 leading-relaxed">
            {description}
          </p>
        </div>

        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/50 mb-4">Quick Links</p>
          <ul className="space-y-2.5">
            {exploreLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm font-semibold text-white/80 hover:text-white transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/50 mb-4">Get Involved</p>
          <ul className="space-y-2.5">
            {[
              { label: "Contact Us", href: "/contact" },
              { label: "Prayer Request", href: "/contact?request=Need%20Prayer" },
              { label: "Give / Pay Dues", href: "/give" },
              { label: "News & Articles", href: "/news" },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm font-semibold text-white/80 hover:text-white transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/50 mb-4">Service Times</p>
          <ul className="space-y-3">
            {(footer?.serviceTimes ?? [
              { name: "Sunday Main Service", detail: "8:00 AM — Sunyani Campus, UENR" },
              { name: "Midweek Word & Prayer", detail: "Wednesdays @ 6:30 PM" },
            ]).map((st) => (
              <li key={st.name}>
                <p className="text-xs font-black text-white">{st.name}</p>
                <p className="text-xs font-semibold text-white/80 mt-0.5">{st.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/15">
        <p className="text-xs font-semibold text-white/50">
          © {new Date().getFullYear()} {name}. All rights reserved.
        </p>
        <p className="text-xs font-semibold text-white/50">
          Christ Apostolic Students & Associates
        </p>
      </div>
    </footer>
  );
}