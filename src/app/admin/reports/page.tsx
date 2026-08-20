'use client';

import React, { useState, useEffect } from 'react';
import {
  TrendUp,
  Users,
  ChartLineUp,
} from '@phosphor-icons/react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
  PieChart, Pie, Cell
} from 'recharts';
import { HeaderSkeleton, MetricCardSkeleton, ChartSectionSkeleton } from '@/components/ui/Skeleton';
import CustomDropdown from '@/components/ui/CustomDropdown';

const COLORS = ['#1E67FC', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6366F1'];

const tooltipFormat = (value: unknown) => `GH₵ ${Number(value ?? 0).toLocaleString()}`;

export default function ReportsPage() {
  const [data, setData] = useState<{
    categoryStats: { name: string; value: number; type: string }[];
    churchStats: { name: string; value: number }[];
    monthlyData: { month: string; amount: number; expense: number; balance: number }[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState('12m');
  const [selectedYear, setSelectedYear] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const rangeOptions = [
    { label: 'Last 12 Months', value: '12m' },
    { label: 'Last 6 Months', value: '6m' },
    { label: 'All Historical Data', value: 'all' },
  ];

  const yearOptions = [
    { label: 'All Years', value: '' },
    ...Array.from({ length: 10 }, (_, i) => {
      const y = new Date().getFullYear() - i;
      return { label: y.toString(), value: y.toString() };
    }),
  ];

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams({ range });
    if (selectedYear) params.set('year', selectedYear);

    fetch(`/api/reports?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((result) => {
        if (cancelled) return;
        if (result === null) {
          setError('Could not load reports.');
        } else {
          setError(null);
          setData(result);
        }
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        console.error('Failed to fetch reports');
        setError('Could not load reports.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [range, selectedYear, refreshKey]);

  if (loading && !data) {
    return (
      <div className="space-y-8 w-full stagger-fade-in">
        <HeaderSkeleton />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCardSkeleton />
          <MetricCardSkeleton />
          <MetricCardSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8"><ChartSectionSkeleton /></div>
          <div className="lg:col-span-4"><ChartSectionSkeleton /></div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="space-y-8 w-full stagger-fade-in">
        <header className="premium-header !mb-0 !pb-6">
          <div className="header-content-root">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">Reports</h1>
              <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">Visual overview of the system</p>
            </div>
          </div>
        </header>
        <div className="card-premium p-10 text-center">
          <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <TrendUp size={24} weight="duotone" className="text-red-500" />
          </div>
          <h3 className="text-lg font-black text-[#0F172A] mb-1">Unable to load reports</h3>
          <p className="text-sm font-semibold text-slate-400 mb-6">{error}</p>
          <button
            onClick={() => { setLoading(true); setRefreshKey(k => k + 1); }}
            className="btn-lux-primary !h-10 !px-5 !text-xs"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const totalIncome = data?.monthlyData?.reduce((sum, m) => sum + m.amount, 0) || 0;
  const totalMembers = data?.churchStats?.reduce((sum, c) => sum + c.value, 0) || 0;
  const lastMonth = data?.monthlyData?.[data.monthlyData.length - 1]?.amount || 0;
  const prevMonth = data?.monthlyData?.[data.monthlyData.length - 2]?.amount || 0;
  const growth = prevMonth > 0 ? ((lastMonth - prevMonth) / prevMonth * 100).toFixed(1) : '0';

  const fundsData = data?.categoryStats
    ?.filter(s => s.type === 'INCOME')
    .map(s => ({ name: s.name, value: s.value })) || [];

  return (
    <div className="space-y-8 w-full max-w-[1400px] mx-auto">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">Reports</h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">Visual overview of the system</p>
          </div>
          <div className="actions-cluster">
            <div className="w-full sm:w-[180px]">
              <CustomDropdown options={yearOptions} value={selectedYear} onChange={(v) => { setLoading(true); setSelectedYear(v); }} placeholder="Year" />
            </div>
            <div className="w-full sm:w-[180px]">
              <CustomDropdown options={rangeOptions} value={range} onChange={(v) => { setLoading(true); setRange(v); }} placeholder="Range" />
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-premium p-5 !flex-row !items-center gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-[#FF6B4A] text-white flex items-center justify-center shrink-0">
            <TrendUp size={22} weight="duotone" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">Total Income</span>
            <div className="flex items-center gap-2">
              <p className="text-lg font-black text-[#0F172A]">GH₵ {totalIncome.toLocaleString()}</p>
              <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border ${parseFloat(growth) >= 0 ? 'bg-emerald-50 text-emerald-600 border-emerald-200/50' : 'bg-red-50 text-red-600 border-red-200/50'}`}>
                {growth}%
              </span>
            </div>
          </div>
        </div>
        <div className="card-premium p-5 !flex-row !items-center gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-[#10B981] text-white flex items-center justify-center shrink-0">
            <Users size={22} weight="duotone" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">Members</span>
            <p className="text-lg font-black text-[#0F172A]">{totalMembers} <span className="text-xs font-bold text-slate-400">Active</span></p>
          </div>
        </div>
        <div className="card-premium p-5 !flex-row !items-center gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-[#8B5CF6] text-white flex items-center justify-center shrink-0">
            <ChartLineUp size={22} weight="duotone" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">Income Growth</span>
            <p className="text-lg font-black text-[#0F172A]">{growth}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 card-premium p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="text-xs font-semibold text-slate-500 block">Monthly Income</span>
              <span className="text-3xl font-black text-slate-900 tracking-tight">GH₵ {totalIncome.toLocaleString()}</span>
            </div>
          </div>
          <div className="flex-1 mt-2">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data?.monthlyData || []}>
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
          </div>
        </div>

        <div className="lg:col-span-4 card-premium p-6">
          <h3 className="text-base font-bold text-[#0F172A] mb-4">Funds Breakdown</h3>
          {fundsData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={fundsData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    isAnimationActive={false}
                  >
                    {fundsData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => tooltipFormat(value ?? 0)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-4">
                {fundsData.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="text-xs font-bold text-slate-600">{item.name}</span>
                    </div>
                    <span className="text-xs font-black text-[#0F172A]">GH₵ {item.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-[200px]">
              <p className="text-xs font-bold text-slate-400">No financial data</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
