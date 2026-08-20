"use client";

import { useState } from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react";
import * as Icons from "@phosphor-icons/react";

const ICON_OPTIONS = [
  "BookOpenText", "Books", "GraduationCap", "Exam", "Backpack",
  "Church", "Cross", "HandsPraying", "HandHeart", "Heart",
  "Flame", "Lightning", "Sparkle", "Star", "Sun",
  "Moon", "Cloud", "Rainbow", "PottedPlant", "Plant",
  "TreeEvergreen", "Leaf", "FlowerTulip", "Butterfly", "Bird",
  "Fish", "Dog", "Cat", "Globe", "Compass",
  "MapPin", "NavigationArrow", "Anchor", "Flag", "Trophy",
  "Shield", "Target", "Eye", "Lightbulb", "Atom",
  "Code", "Database", "ChartLineUp", "Coin", "Coins",
  "Wallet", "Gift", "HandCoins", "Handshake", "Megaphone",
  "SpeakerSimpleHigh", "Microphone", "MusicNotes", "VideoCamera", "Camera",
  "PaintBrush", "Pencil", "Hammer", "Wrench", "GearSix",
  "Buildings", "Building", "House", "Tent", "Campfire",
  "Binoculars", "RocketLaunch", "Planet", "Users", "User",
  "ChatCircle", "Phone", "Calendar", "Clock", "Paperclip",
  "Certificate", "Medal", "Student",
] as const;

interface IconPickerProps {
  value: string;
  onChange: (iconName: string) => void;
}

const iconEntries = ICON_OPTIONS.map((name) => {
  const Comp = (Icons as unknown as Record<string, React.ElementType>)[name];
  return { name, Comp };
});

export default function IconPicker({ value, onChange }: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const CurrentIcon = (Icons as unknown as Record<string, React.ElementType>)[value];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-3 py-2.5 border border-black/15 rounded-[12px] bg-white hover:border-[#1E67FC]/40 transition-all text-left"
      >
        <div className="w-9 h-9 rounded-[10px] bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center shrink-0">
          {CurrentIcon ? <CurrentIcon size={18} weight="duotone" /> : <span className="text-xs font-bold text-[#94A3B8]">?</span>}
        </div>
        <span className="text-sm font-semibold text-[#0F172A] flex-1 truncate">
          {value || "Select icon"}
        </span>
        {open ? <CaretUp size={14} className="text-[#94A3B8]" /> : <CaretDown size={14} className="text-[#94A3B8]" />}
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full max-h-64 overflow-y-auto rounded-[14px] border border-black/10 bg-white shadow-xl p-2">
          <div className="grid grid-cols-6 gap-1">
            {iconEntries.map(({ name, Comp }) => (
              <button
                key={name}
                type="button"
                onClick={() => { onChange(name); setOpen(false); }}
                title={name}
                className={`flex items-center justify-center w-full aspect-square rounded-[10px] transition-all ${
                  value === name
                    ? "bg-[#1E67FC] text-white"
                    : "text-[#475569] hover:bg-[#EBF2FF] hover:text-[#1E67FC]"
                }`}
              >
                <Comp size={18} weight="duotone" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}