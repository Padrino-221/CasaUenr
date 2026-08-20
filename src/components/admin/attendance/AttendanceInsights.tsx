'use client';

import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HeaderSkeleton, MetricCardSkeleton, ChartSectionSkeleton } from '@/components/ui/Skeleton';
import CustomDropdown from '@/components/ui/CustomDropdown';
import CustomDateTimePicker from '@/components/ui/CustomDateTimePicker';

interface InsightSummary {
  totalSessions: number;
  avgAttendance: number;
  totalAttendance: number;
}

interface TrendItem {
  month: string;
  avg: number;
}

interface InsightsData {
  summary: InsightSummary;
  trends: TrendItem[];
}

export default function AttendanceInsights() {
  const [data, setData] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState<Date | null>(null);
  const [dateTo, setDateTo] = useState<Date | null>(null);
  const [serviceType, setServiceType] = useState('');

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (dateFrom) params.set('dateFrom', dateFrom.toISOString().split('T')[0]);
    if (dateTo) params.set('dateTo', dateTo.toISOString().split('T')[0]);
    if (serviceType) params.set('serviceType', serviceType);

    fetch(`/api/attendance/insights?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((result) => {
        if (cancelled || !result) return;
        setData(result);
      })
      .catch(() => console.error('Failed to fetch insights'))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [dateFrom, dateTo, serviceType]);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <HeaderSkeleton />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCardSkeleton />
          <MetricCardSkeleton />
          <MetricCardSkeleton />
        </div>
        <ChartSectionSkeleton />
      </div>
    );
  }

  const summary = data?.summary || { totalSessions: 0, avgAttendance: 0, totalAttendance: 0 };
  const trends = data?.trends || [];

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 bg-slate-50/50 p-4 rounded-[24px] border border-black/5 items-center overflow-visible">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <CustomDateTimePicker
            label="From"
            value={dateFrom || new Date()}
            onChange={(d) => { setLoading(true); setDateFrom(d); }}
          />
          <span className="text-slate-400 text-xs">to</span>
          <CustomDateTimePicker
            label="To"
            value={dateTo || new Date()}
            onChange={(d) => { setLoading(true); setDateTo(d); }}
          />
        </div>
        <div className="w-full sm:w-48">
          <CustomDropdown
            value={serviceType}
            onChange={(v) => { setLoading(true); setServiceType(v); }}
            options={[
              { label: 'All Types', value: '' },
              { label: 'Sunday Service', value: 'Sunday Service' },
              { label: 'Bible Study', value: 'Bible Study' },
              { label: 'Prayer Meeting', value: 'Prayer Meeting' },
              { label: 'Midweek Service', value: 'Midweek Service' },
            ]}
            placeholder="Service Type"
          />
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-premium p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1E67FC] text-white flex items-center justify-center">
              <span className="text-sm font-black">{summary.totalSessions}</span>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Sessions</p>
              <p className="text-lg font-black text-[#0F172A]">{summary.totalSessions}</p>
            </div>
          </div>
        </div>
        <div className="card-premium p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#10B981] text-white flex items-center justify-center">
              <span className="text-sm font-black">{Math.round(summary.avgAttendance)}</span>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Avg Attendance</p>
              <p className="text-lg font-black text-[#0F172A]">{Math.round(summary.avgAttendance)}</p>
            </div>
          </div>
        </div>
        <div className="card-premium p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#8B5CF6] text-white flex items-center justify-center">
              <span className="text-sm font-black">{summary.totalAttendance}</span>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Present</p>
              <p className="text-lg font-black text-[#0F172A]">{summary.totalAttendance}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trends Chart */}
      {trends.length > 0 && (
        <div className="card-premium p-6">
          <h3 className="text-base font-bold text-[#0F172A] mb-4">Attendance Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 800, fill: '#94A3B8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fontWeight: 800, fill: '#94A3B8' }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                labelStyle={{ fontWeight: 800, fontSize: '10px', textTransform: 'uppercase' }}
              />
              <Line type="monotone" dataKey="avg" stroke="#1E67FC" strokeWidth={2} dot={{ r: 4, fill: '#1E67FC' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {trends.length === 0 && !loading && (
        <div className="card-premium p-12 text-center">
          <p className="text-sm font-bold text-[#94A3B8]">No attendance data available for the selected filters</p>
        </div>
      )}
    </div>
  );
}
