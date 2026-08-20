'use client';

import React from 'react';
import { Buildings, Crown } from '@phosphor-icons/react';

interface ChartDataItem {
  name: string;
  value: number;
}

interface RegionalAnalyticsProps {
  chartData: ChartDataItem[];
}

export default function RegionalAnalytics({ chartData }: RegionalAnalyticsProps) {
  const sorted = [...chartData].sort((a, b) => b.value - a.value);
  const maxValue = sorted.length > 0 ? sorted[0].value : 1;

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Buildings size={32} weight="duotone" className="text-[#94A3B8] mb-3" />
        <p className="text-sm font-bold text-[#94A3B8]">No church data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sorted.map((item, index) => {
        const percentage = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
        const isTop = index === 0;

        return (
          <div key={item.name} className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
              {isTop ? (
                <Crown size={14} weight="duotone" className="text-amber-500" />
              ) : (
                <span className="text-[10px] font-black text-slate-400">{index + 1}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-[#0F172A] truncate">{item.name}</span>
                <span className="text-[10px] font-black text-[#1E67FC] ml-2">{item.value}</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${isTop ? 'bg-[#1E67FC]' : 'bg-[#1E67FC]/40'}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
