'use client';

import React, { useSyncExternalStore } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

interface MonthlyDataItem {
  month: string;
  amount: number;
}

interface MonthlyIncomeAnalyticsProps {
  data: MonthlyDataItem[];
}

const tooltipFormat = (value: unknown) => `GH₵ ${Number(value ?? 0).toLocaleString()}`;

const emptySubscribe = () => () => {};

export default function MonthlyIncomeAnalytics({ data }: MonthlyIncomeAnalyticsProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) return null;

  if (data.length === 0 || data.every((d) => d.amount === 0)) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-sm font-bold text-[#94A3B8]">No income collections yet</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#1E67FC" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#1E67FC" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 800, fill: '#94A3B8' }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 10, fontWeight: 800, fill: '#94A3B8' }} tickLine={false} axisLine={false} tickFormatter={(v) => `₵${v}`} />
        <Tooltip formatter={(value) => tooltipFormat(value ?? 0)} contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }} />
        <Area type="monotone" dataKey="amount" stroke="#1E67FC" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" isAnimationActive={false} animationDuration={0} />
      </AreaChart>
    </ResponsiveContainer>
  );
}