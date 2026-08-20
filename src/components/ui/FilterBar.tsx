"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { useCallback, useTransition } from "react";

export interface FilterOption {
  label: string;
  value: string;
}

interface FilterBarProps {
  searchPlaceholder?: string;
  filters: {
    key: string;
    label: string;
    options: FilterOption[];
  }[];
}

export default function FilterBar({
  searchPlaceholder = "Search…",
  filters,
}: FilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentSearch = searchParams.get("q") ?? "";

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      // Reset to page 1 when filters change
      params.delete("page");
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      startTransition(() => {
        router.push(`?${params.toString()}`);
      });
    },
    [router, searchParams, startTransition]
  );

  return (
    <div className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-white border border-black/5 p-4 rounded-[24px] mb-6 overflow-visible">
      <div className="relative w-full lg:w-[280px]">
        <MagnifyingGlass
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          weight="duotone"
        />
        <input
          type="text"
          placeholder={searchPlaceholder}
          defaultValue={currentSearch}
          onChange={(e) => updateParam("q", e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
        {filters.map((filter) => {
          const currentValue = searchParams.get(filter.key) ?? "";
          return (
            <div key={filter.key} className="w-full sm:w-[160px]">
              <select
                value={currentValue}
                onChange={(e) => updateParam(filter.key, e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-xs text-[#0F172A] appearance-none cursor-pointer"
              >
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
        {isPending && (
          <span className="text-xs font-bold text-[#94A3B8] animate-pulse">
            Loading…
          </span>
        )}
      </div>
    </div>
  );
}
