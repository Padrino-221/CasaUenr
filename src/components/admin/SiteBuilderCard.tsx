"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Sparkle, ArrowRight } from "@phosphor-icons/react";
import { SiteBuilder } from "./site-builder/SiteBuilder";

export default function SiteBuilderCard() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="card-premium p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-[16px] bg-[#1E67FC]/10 flex items-center justify-center shrink-0">
            <Sparkle size={22} className="text-[#1E67FC]" weight="bold" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-black text-[#0F172A] mb-1">Site Builder</h3>
            <p className="text-sm font-semibold text-[#475569] mb-4">
              Edit every page, section, and design token of the website in a full-screen sandbox with live preview.
            </p>
            <div className="flex flex-wrap gap-2 mb-4">
              {["Live preview", "Undo / redo", "Save & Publish"].map((f) => (
                <span key={f} className="text-[10px] font-bold bg-black/[0.04] text-[#475569] rounded-full px-3 py-1">
                  {f}
                </span>
              ))}
            </div>
            <button onClick={() => setOpen(true)} className="btn-lux-primary !h-10 !px-5 !text-xs">
              <Sparkle size={15} weight="bold" />
              <span>Open Site Builder</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {open && createPortal(<SiteBuilder onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}
