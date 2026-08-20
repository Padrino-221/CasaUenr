import Link from "next/link";

export default function StatCard({
  label,
  value,
  icon: Icon,
  bg,
  href,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  bg: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="card-premium p-5 !flex-row !items-center gap-4 transition-all duration-300 group"
    >
      <div
        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-[16px] sm:rounded-[18px] ${bg} text-white flex items-center justify-center shrink-0 border border-white/40 transition-transform duration-300 group-hover:scale-105`}
      >
        <Icon size={22} weight="bold" />
      </div>
      <div className="flex flex-col min-w-0">
        <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">
          {label}
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight leading-none mt-1">
          {value.toLocaleString()}
        </h3>
      </div>
    </Link>
  );
}
