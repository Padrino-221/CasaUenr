"use client";

import { useEffect, useState, useCallback } from "react";
import { X, CaretLeft, CaretRight, CalendarBlank } from "@phosphor-icons/react";
import { cldImageUrl } from "@/lib/cloudinary-client";
import Portal from "@/components/ui/Portal";

export interface GalleryItem {
  id: string;
  title: string;
  publicId: string;
  url: string;
  createdAt: string;
}

const PIN_RATIOS = ["aspect-[3/4]", "aspect-[4/5]", "aspect-[1/1]"];

export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const prev = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i - 1 + items.length) % items.length)),
    [items.length]
  );
  const next = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i + 1) % items.length)),
    [items.length]
  );

  useEffect(() => {
    if (openIndex === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [openIndex, close, prev, next]);

  const current = openIndex !== null ? items[openIndex] : null;

  return (
    <>
      <div className="columns-2 lg:columns-3 gap-3 sm:gap-6">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOpenIndex(idx)}
            className={`relative mb-3 sm:mb-6 break-inside-avoid block w-full text-left rounded-[16px] overflow-hidden border border-[#E2E8F0] bg-white group cursor-pointer transition-all duration-300 hover:border-[#1E67FC]/30`}
          >
            <div className="overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cldImageUrl(item.publicId, 1200) || item.url}
                alt={item.title}
                loading="lazy"
                className={`w-full ${PIN_RATIOS[idx % PIN_RATIOS.length]} object-cover transition-transform duration-500 ease-out group-hover:scale-105`}
              />
            </div>
            <div className="px-3 py-2.5">
              <h3 className="text-xs font-bold text-[#0F172A] truncate">{item.title}</h3>
              <span className="text-[10px] font-semibold text-[#94A3B8] mt-1 flex items-center gap-1">
                <CalendarBlank size={10} weight="fill" />
                {new Date(item.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
              </span>
            </div>
          </button>
        ))}
      </div>

      {current && (
        <Portal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={close} />
            <button
              onClick={close}
              className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
              aria-label="Close"
            >
              <X size={22} weight="bold" />
            </button>
            <button
              onClick={prev}
              className="absolute left-3 sm:left-6 z-10 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
              aria-label="Previous image"
            >
              <CaretLeft size={22} weight="bold" />
            </button>
            <button
              onClick={next}
              className="absolute right-3 sm:right-6 z-10 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
              aria-label="Next image"
            >
              <CaretRight size={22} weight="bold" />
            </button>

            <figure className="relative max-w-4xl w-full flex flex-col items-center animate-in zoom-in-[0.98] fade-in duration-200">
              <div className="relative w-full max-h-[75vh] overflow-hidden rounded-[24px] bg-black/40 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cldImageUrl(current.publicId, 1600) || current.url}
                  alt={current.title}
                  className="max-w-full max-h-[75vh] w-auto h-auto object-contain"
                />
              </div>
              <figcaption className="mt-4 text-center">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#38BDF8]">
                  {new Date(current.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
                </span>
                <h3 className="text-lg font-black text-white mt-1">{current.title}</h3>
                <span className="text-[10px] font-bold text-white/50 mt-1 inline-block">
                  {(openIndex ?? 0) + 1} / {items.length}
                </span>
              </figcaption>
            </figure>
          </div>
        </Portal>
      )}
    </>
  );
}