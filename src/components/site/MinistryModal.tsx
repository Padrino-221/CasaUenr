"use client";

import { X } from "@phosphor-icons/react";
import * as AllIcons from "@phosphor-icons/react";
import { cldImageUrl } from "@/lib/cloudinary-client";

interface MinistryData {
  icon: string;
  title: string;
  body: string;
  activities: string;
  leader: string;
  assistantLeader: string;
  contact: string;
  image1: string;
  image2: string;
}

const ICON_MAP: Record<string, React.ElementType> = new Proxy({} as Record<string, React.ElementType>, {
  get(_, prop: string) {
    return (AllIcons as unknown as Record<string, React.ElementType>)[prop];
  },
});

export default function MinistryModal({ ministry, onClose }: { ministry: MinistryData; onClose: () => void }) {
  const Icon = ministry.icon ? ICON_MAP[ministry.icon] : null;
  const activities = ministry.activities
    ? ministry.activities.split(",").map((a) => a.trim()).filter(Boolean)
    : [];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#1E67FC]/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-[20px] w-full max-w-[880px] border border-[#E2E8F0] overflow-hidden max-h-[85vh] md:overflow-y-auto sm:overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors shadow-md md:shadow-none md:border md:border-[#E2E8F0]"
        >
          <X size={16} weight="bold" className="text-[#475569]" />
        </button>

        {/* Mobile: stacked single-column, no images section — compact */}
        <div className="md:grid md:grid-cols-[1fr_1.1fr]">
          {/* Images — hidden on mobile, visible on md+ */}
          <div className="hidden md:flex flex-col gap-2 p-4">
            {ministry.image1 ? (
              <div className="rounded-[14px] overflow-hidden aspect-[16/9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cldImageUrl(ministry.image1, 800)} alt={ministry.title} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="rounded-[14px] bg-[#F1F5F9] aspect-[16/9]" />
            )}
            {ministry.image2 ? (
              <div className="rounded-[14px] overflow-hidden aspect-[16/9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cldImageUrl(ministry.image2, 800)} alt="" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="rounded-[14px] bg-[#F1F5F9] aspect-[16/9]" />
            )}
          </div>

          {/* Details */}
          <div className="p-4 sm:p-6 md:px-8 md:pt-16 md:pb-8 flex flex-col">
            <div className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3">
              {Icon && (
                <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-[14px] sm:rounded-[16px] bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center shrink-0">
                  <Icon size={20} weight="duotone" className="sm:hidden" />
                  <Icon size={24} weight="duotone" className="hidden sm:block md:hidden" />
                  <Icon size={28} weight="duotone" className="hidden md:block" />
                </div>
              )}
              <h2 className="text-xl sm:text-2xl md:text-[28px] font-black text-[#0F172A] leading-tight">{ministry.title}</h2>
            </div>

            {ministry.body && (
              <p className="text-[14px] sm:text-[15px] text-[#475569] leading-relaxed mb-3 sm:mb-4">{ministry.body}</p>
            )}

            {activities.length > 0 && (
              <div className="mb-4 sm:mb-5">
                <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#0F172A] block mb-2 sm:mb-3">Key Activities</span>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {activities.map((a) => (
                    <span key={a} className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#EBF2FF] text-[#1E67FC] text-[12px] sm:text-[13px] font-bold">{a}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-3 sm:gap-y-4">
              {ministry.leader && (
                <div>
                  <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[#94A3B8] block mb-0.5 sm:mb-1">Main Leader</span>
                  <p className="text-[13px] sm:text-sm font-bold text-[#0F172A]">{ministry.leader}</p>
                </div>
              )}
              {ministry.assistantLeader && (
                <div>
                  <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[#94A3B8] block mb-0.5 sm:mb-1">Assistant Leader</span>
                  <p className="text-[13px] sm:text-sm font-bold text-[#0F172A]">{ministry.assistantLeader}</p>
                </div>
              )}
              {ministry.contact && (
                <div className="col-span-2">
                  <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[#94A3B8] block mb-0.5 sm:mb-1">Contact to Join</span>
                  <p className="text-[13px] sm:text-sm font-bold text-[#0F172A]">{ministry.contact}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
