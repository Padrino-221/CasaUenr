'use client';

import React, { useSyncExternalStore } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ChartDataItem {
  name: string;
  value: number;
}

interface LocalAnalyticsProps {
  chartData: ChartDataItem[];
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 rounded-xl border border-[#E2E8F0]">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
        <p className="text-sm font-black text-[#1E67FC]">
          GH₵ {payload[0].value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </p>
      </div>
    );
  }
  return null;
};

const emptySubscribe = () => () => {};

export default function LocalAnalytics({ chartData }: LocalAnalyticsProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) return null;

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-sm font-bold text-[#94A3B8]">No recent collections to display</p>
      </div>
    );
  }

  const maxValue = Math.max(...chartData.map(d => d.value));
  const chartHeight = maxValue > 0 ? Math.min(300, Math.max(150, maxValue * 0.5)) : 200;

  return (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <BarChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 10, fontWeight: 800, fill: '#94A3B8' }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tick={{ fontSize: 10, fontWeight: 800, fill: '#94A3B8' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `₵${value}`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar
          dataKey="value"
          fill="#1E67FC"
          radius={[6, 6, 0, 0]}
          maxBarSize={40}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
