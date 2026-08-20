"use client";

import { useState } from "react";
import * as AllIcons from "@phosphor-icons/react/dist/ssr";
import MinistryModal from "@/components/site/MinistryModal";

interface MinistryItem {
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

const FALLBACK_ICONS = ["Megaphone", "MusicNotes", "HandsPraying", "VideoCamera", "Users", "HandHeart"];

const ICON_MAP: Record<string, React.ElementType> = new Proxy({} as Record<string, React.ElementType>, {
  get(_, prop: string) {
    return (AllIcons as Record<string, React.ElementType>)[prop] || (AllIcons as Record<string, React.ElementType>).Megaphone;
  },
});

export default function MinistriesGrid({ items }: { items: MinistryItem[] }) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((wing, i) => {
          const iconName = wing.icon || FALLBACK_ICONS[i % FALLBACK_ICONS.length];
          const Icon = ICON_MAP[iconName];
          return (
            <button
              key={wing.title || i}
              type="button"
              onClick={() => setSelected(i)}
              className={`text-left card-premium p-7 hover:-translate-y-0.5 transition-all cursor-pointer ${i === items.length - 1 && items.length % 2 === 1 ? "md:col-span-2" : ""}`}
            >
              <div className="flex items-start gap-5">
                <div className="w-12 h-12 rounded-[16px] bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center shrink-0">
                  <Icon size={24} weight="duotone" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-black text-[#0F172A] leading-snug">{wing.title}</h2>
                  <p className="text-sm font-semibold text-[#475569] leading-relaxed mt-2">{wing.body}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {selected !== null && items[selected] && (
        <MinistryModal ministry={items[selected]} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
