import React from 'react';
import {
  UsersThree,
  Wallet,
  TrendUp,
  CalendarBlank,
  DownloadSimple,
  Building,
} from '@phosphor-icons/react/dist/ssr';
import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import LocalAnalytics from '@/components/admin/dashboard/LocalAnalytics';
import Link from 'next/link';

export const metadata = { title: "Local Dashboard" };

export default async function LocalDashboard() {
  const user = await requireRoles(["LOCAL_ADMIN"]);
  const churchId = user.churchId ?? "none";

  const currentInstitution = await db.church.findUnique({
    where: { id: churchId },
    include: { region: true }
  });

  const [
    membersCount,
    totalFinancials,
    leadersCount,
    currentYear,
    activeSemester,
  ] = await Promise.all([
    db.member.count({ where: { churchId } }),
    db.transaction.aggregate({
      where: { churchId, type: 'INCOME' },
      _sum: { amount: true }
    }),
    db.member.count({ where: { churchId, isLeader: true } }),
    db.academicYear.findFirst({
      where: { churchId, isCurrent: true }
    }),
    db.semester.findFirst({
      where: { churchId, status: 'ACTIVE' }
    }),
  ]);

  const stats = [
    {
      label: 'Members',
      value: membersCount.toLocaleString(),
      icon: UsersThree,
      change: 'Total',
      color: 'text-white',
      bg: 'bg-[#10B981]',
      ringColor: 'ring-[#10B981]/15',
      shadowColor: 'shadow-[#10B981]/20',
      pillBg: 'bg-emerald-50/70 text-emerald-600 border-emerald-200/50'
    },
    {
      label: 'Total Finance',
      value: `GH₵ ${(totalFinancials._sum.amount || 0).toLocaleString()}`,
      icon: Wallet,
      change: 'Lifetime',
      color: 'text-white',
      bg: 'bg-[#FF6B4A]',
      ringColor: 'ring-[#FF6B4A]/15',
      shadowColor: 'shadow-[#FF6B4A]/20',
      pillBg: 'bg-emerald-50/70 text-emerald-600 border-emerald-200/50'
    },
    {
      label: 'Student Leaders',
      value: leadersCount.toString(),
      icon: TrendUp,
      change: 'Active',
      color: 'text-white',
      bg: 'bg-[#3B82F6]',
      ringColor: 'ring-[#3B82F6]/15',
      shadowColor: 'shadow-[#3B82F6]/20',
      pillBg: 'bg-blue-50/70 text-blue-600 border-blue-200/50'
    },
    {
      label: 'Current Cycle',
      value: activeSemester?.name || 'No Active Sem',
      icon: CalendarBlank,
      change: currentYear?.name || 'N/A',
      color: 'text-white',
      bg: 'bg-[#3B82F6]',
      ringColor: 'ring-[#3B82F6]/15',
      shadowColor: 'shadow-[#3B82F6]/20',
      pillBg: 'bg-indigo-50/70 text-indigo-600 border-indigo-200/50'
    },
  ];

  const now = new Date();
  const chartCutoff = new Date(now);
  chartCutoff.setDate(chartCutoff.getDate() - 180);

  const recentCollections = await db.transaction.findMany({
    where: { churchId, type: 'INCOME' },
    take: 5,
    orderBy: { date: 'desc' },
    include: { member: true }
  });

  const recentTransactionsForChart = await db.transaction.findMany({
    where: {
      churchId,
      type: 'INCOME',
      date: { gte: chartCutoff }
    },
    orderBy: { date: 'asc' },
    select: { date: true, amount: true }
  });

  let chartData: { name: string; value: number }[] = Object.values((recentTransactionsForChart as { date: Date; amount: number }[]).reduce((acc: Record<string, { name: string; value: number }>, t: { date: Date; amount: number }) => {
    const day = new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    if (!acc[day]) acc[day] = { name: day, value: 0 };
    acc[day].value += t.amount;
    return acc;
  }, {})).slice(-6);

  if (chartData.length === 0) {
    const fallbackTransactions = await db.transaction.findMany({
      where: { churchId, type: 'INCOME' },
      orderBy: { date: 'desc' },
      take: 6,
      select: { date: true, amount: true }
    });

    chartData = fallbackTransactions.map((t: { date: Date; amount: number }) => ({
      name: new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      value: t.amount
    }));
  }

  return (
    <div className="space-y-8 w-full max-w-[1400px] mx-auto stagger-fade-in">

      {/* Premium Header */}
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <div className="flex items-center gap-2 mb-2 text-[#1E67FC] font-black text-[10px] uppercase tracking-widest">
              <Building size={14} weight="bold" />
              <span>Church Hub • {currentInstitution?.region?.name}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">{currentInstitution?.name}</h1>
            <p className="text-sm uppercase font-black text-[#94A3B8] tracking-widest mt-2.5">Manage your church</p>
          </div>
          <div className="actions-cluster">
            <Link
              href="/admin/reports"
              className="btn-glass-alt"
            >
              <DownloadSimple size={18} weight="bold" />
              <span>Export Records</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Redesigned Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="card-premium p-5 !flex-row !items-center gap-4 transition-all duration-300 group">
              <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-[16px] sm:rounded-[20px] ${stat.bg} ${stat.color} flex items-center justify-center shrink-0 ring-4 sm:ring-6 ${stat.ringColor} shadow-lg ${stat.shadowColor} transition-transform duration-300 group-hover:scale-105`}>
                <Icon size={20} className="sm:hidden" weight="bold" />
                <Icon size={26} className="hidden sm:block" weight="bold" />
              </div>

              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">{stat.label}</span>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <h3 className="text-base sm:text-lg md:text-xl font-black text-[#0F172A] tracking-tight leading-none truncate">
                    {stat.value}
                  </h3>
                  <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border flex items-center gap-0.5 shrink-0 ${stat.pillBg}`}>
                    {stat.change}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Analytics Card */}
        <div className="lg:col-span-8 card-premium p-6 flex flex-col justify-between hover:border-[#1E67FC]/20 transition-all duration-300">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="text-xs font-semibold text-[#94A3B8] block">Finance Analytics</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-[#0F172A] tracking-tight">GH₵ {(totalFinancials._sum.amount || 0).toLocaleString()}</span>
                <span className="text-xs font-bold text-[#94A3B8] uppercase tracking-widest">Received Finance</span>
              </div>
            </div>
          </div>
          <div className="flex-1 mt-2">
            <LocalAnalytics chartData={chartData} />
          </div>
        </div>

        {/* Dynamic Activity/Calendar Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-6">

          <div className="card-premium !p-0 hover:border-[#1E67FC]/20 transition-all duration-300 flex-grow">
            <div className="p-5 border-b border-[#E2E8F0]/80 flex justify-between items-center bg-white/40">
              <div>
                <span className="text-[9px] font-black uppercase tracking-widest text-[#94A3B8] block">Finance</span>
                <h3 className="text-base font-bold text-[#0F172A] mt-0.5">Recent Collections</h3>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {recentCollections.map((col) => (
                <div key={col.id} className="p-4 hover:bg-slate-50/50 transition-all flex justify-between items-center group">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-50 border border-[#E2E8F0] flex items-center justify-center font-black text-[#1E67FC] text-[10px] group-hover:scale-105 transition-transform duration-300">
                      {col.member ? col.member.name.substring(0, 2).toUpperCase() : 'IN'}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-[#0F172A] truncate max-w-[140px]">{col.member ? col.member.name : 'Institutional'}</div>
                      <div className="text-xs font-black text-[#94A3B8] uppercase tracking-widest">{col.category.replace(/_/g, ' ')}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-[#1E67FC] text-xs">GH₵ {col.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    <div className="text-xs font-semibold text-[#475569] mt-0.5">{new Date(col.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</div>
                  </div>
                </div>
              ))}
              {recentCollections.length === 0 && (
                <div className="p-8 text-center text-xs font-black text-[#94A3B8] uppercase tracking-widest">No collections registered yet.</div>
              )}
            </div>
          </div>



        </div>
      </div>
    </div>
  );
}