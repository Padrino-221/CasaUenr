import React from 'react';
import {
  ArrowRight,
  CaretRight,
  DownloadSimple,
  UsersThree,
  Wallet,
  CalendarBlank,
} from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import LocalAnalytics from '@/components/admin/dashboard/LocalAnalytics';

export const metadata = { title: "Regional Dashboard" };

export default async function RegionalDashboard() {
  const user = await requireRoles(["REGIONAL_ADMIN"]);
  const regionId = user.regionId ?? "none";

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [membersCount, eventsCount, totalFinancials, regionData, membersThisMonth, membersLastMonth, incomeThisMonth, incomeLastMonth] = await Promise.all([
    db.member.count({ where: { church: { regionId } } }),
    db.event.count({ where: { regionId } }),
    db.transaction.aggregate({
      where: { church: { regionId }, type: 'INCOME' },
      _sum: { amount: true }
    }),
    db.region.findUnique({ where: { id: regionId }, select: { name: true } }),
    db.member.count({ where: { church: { regionId }, createdAt: { gte: startOfMonth } } }),
    db.member.count({ where: { church: { regionId }, createdAt: { gte: startOfLastMonth, lt: startOfMonth } } }),
    db.transaction.aggregate({
      where: { church: { regionId }, type: 'INCOME', date: { gte: startOfMonth } },
      _sum: { amount: true }
    }),
    db.transaction.aggregate({
      where: { church: { regionId }, type: 'INCOME', date: { gte: startOfLastMonth, lt: startOfMonth } },
      _sum: { amount: true }
    }),
  ]);

  const currentRegion = regionData?.name || "Region";

  const memberGrowth = membersLastMonth > 0
    ? ((membersThisMonth - membersLastMonth) / membersLastMonth) * 100
    : membersThisMonth > 0
      ? 100
      : 0;
  const incomeGrowth = incomeLastMonth._sum.amount && incomeLastMonth._sum.amount > 0
    ? (((incomeThisMonth._sum.amount || 0) - incomeLastMonth._sum.amount) / incomeLastMonth._sum.amount) * 100
    : (incomeThisMonth._sum.amount || 0) > 0
      ? 100
      : 0;

  const stats = [
    {
      label: 'Total Income',
      value: `GH₵ ${(totalFinancials._sum.amount || 0).toLocaleString()}`,
      icon: Wallet,
      change: `${incomeGrowth >= 0 ? '+' : ''}${incomeGrowth.toFixed(1)}%`,
      color: 'text-white',
      bg: 'bg-[#FF6B4A]',
      ringColor: 'ring-[#FF6B4A]/15',
      shadowColor: 'shadow-[#FF6B4A]/20',
      pillBg: 'bg-emerald-50/70 text-emerald-600 border-emerald-200/50'
    },
    {
      label: `${currentRegion} Members`,
      value: membersCount.toLocaleString(),
      icon: UsersThree,
      change: `${memberGrowth >= 0 ? '+' : ''}${memberGrowth.toFixed(1)}%`,
      color: 'text-white',
      bg: 'bg-[#10B981]',
      ringColor: 'ring-[#10B981]/15',
      shadowColor: 'shadow-[#10B981]/20',
      pillBg: 'bg-emerald-50/70 text-emerald-600 border-emerald-200/50'
    },
    {
      label: 'Active Events',
      value: eventsCount.toString(),
      icon: CalendarBlank,
      change: 'Total',
      color: 'text-white',
      bg: 'bg-[#3B82F6]',
      ringColor: 'ring-[#3B82F6]/15',
      shadowColor: 'shadow-[#3B82F6]/20',
      pillBg: 'bg-blue-50/70 text-blue-600 border-blue-200/50'
    },
  ];

  const recentTransactions = await db.transaction.findMany({
    where: { church: { regionId }, type: 'INCOME' },
    take: 4,
    orderBy: { date: 'desc' },
    include: { church: true }
  });

  const chartCutoff = new Date(now);
  chartCutoff.setDate(chartCutoff.getDate() - 180);

  const recentTransactionsForChart = await db.transaction.findMany({
    where: { church: { regionId }, type: 'INCOME', date: { gte: chartCutoff } },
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
      where: { church: { regionId }, type: 'INCOME' },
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
    <div className="space-y-8 w-full stagger-fade-in">

      {/* Regional Header */}
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#1E67FC] block mb-2">Dashboard</span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">{currentRegion}</h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">Manage your churches and view reports</p>
          </div>
          <div className="actions-cluster">
            <Link href="/admin/reports" className="btn-glass-alt">
              <DownloadSimple size={18} weight="bold" />
              <span>Export Records</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Redesigned Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                  <h3 className="text-lg sm:text-xl md:text-2xl font-black text-[#0F172A] tracking-tight leading-none">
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

      {/* Main Charts & Promos Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

        {/* Performance (span 8) */}
        <div className="lg:col-span-8 card-premium p-6 flex flex-col justify-between hover:border-[#1E67FC]/20 transition-all duration-300">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="text-xs font-semibold text-slate-500 block">Finance Analytics</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-slate-900 tracking-tight">GH₵ {(totalFinancials._sum.amount || 0).toLocaleString()}</span>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Received Finance</span>
              </div>
            </div>
          </div>
          <div className="flex-1 mt-2">
            <LocalAnalytics chartData={chartData} />
          </div>
        </div>

        {/* Sleek Blue Gradient Promo Callout */}
        <div className="lg:col-span-4 rounded-[24px] bg-gradient-to-br from-[#1E67FC] to-[#1E67FC] p-4 sm:p-6 lg:p-8 text-white flex flex-col justify-between relative overflow-hidden group min-h-[260px] sm:min-h-[360px] hover:shadow-[0_20px_50px_rgba(79,70,229,0.18)] transition-all duration-500 border border-white/5">

          <div className="absolute -bottom-16 -right-16 w-[340px] h-[340px] rounded-full bg-[#1358E2] pointer-events-none transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute -bottom-28 -right-20 w-[300px] h-[300px] rounded-full bg-[#38BDF8] pointer-events-none transition-transform duration-700 group-hover:-translate-y-1 group-hover:scale-105" />
          <div className="absolute -bottom-40 -right-24 w-[260px] h-[260px] rounded-full bg-[#00D2FF] pointer-events-none transition-transform duration-700 group-hover:-translate-y-2 group-hover:scale-105" />

          <div className="relative z-10 flex-1">
            <span className="text-[9px] font-black bg-white/12 border border-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full uppercase tracking-widest !text-white block w-fit">
              Reports
            </span>
            <h4 className="text-[22px] font-extrabold mt-6 leading-[1.25] !text-white tracking-tight">
              View Giving Trends
            </h4>
            <p className="text-sm !text-[#EBF2FF]/90 mt-3 leading-relaxed font-medium">
              Track giving, expenses, and member growth across all churches in your region.
            </p>
          </div>

          <Link href="/admin/reports" className="relative z-10 w-fit bg-white text-[#1E67FC] font-extrabold text-xs uppercase tracking-widest py-3.5 px-6 rounded-full hover:bg-slate-50 transition-all shadow-lg shadow-indigo-900/20 active:scale-[0.98] mt-6 flex items-center gap-2 group/btn">
            <span>View Reports</span>
            <span className="transition-transform duration-300 group-hover/btn:translate-x-1"><ArrowRight weight="duotone" size={12} /></span>
          </Link>
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        <div className="lg:col-span-12 card-premium !p-0 hover:border-[#1E67FC]/20 transition-all duration-300">
          <div className="p-5 border-b border-[#E2E8F0]/80 flex justify-between items-center bg-white/40">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#94A3B8] block">Finance</span>
              <h3 className="text-base font-bold text-[#0F172A] mt-0.5">Transactions</h3>
            </div>
            <Link href="/admin/finance" className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-100 hover:bg-[#1E67FC]/5 hover:text-[#1E67FC] hover:border-[#1E67FC]/10 transition-all text-[10px] font-extrabold uppercase tracking-widest text-[#475569] group h-9">
              <span>View Ledger</span>
              <CaretRight size={12} className="transition-transform group-hover:translate-x-0.5" weight="duotone" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0]/80 bg-slate-50/50">
                  <th className="py-3 px-5 text-[10px] font-black uppercase tracking-widest text-[#94A3B8]">reference</th>
                  <th className="py-3 px-5 text-[10px] font-black uppercase tracking-widest text-[#94A3B8]">date</th>
                  <th className="py-3 px-5 text-[10px] font-black uppercase tracking-widest text-[#94A3B8]">church</th>
                  <th className="py-3 px-5 text-[10px] font-black uppercase tracking-widest text-[#94A3B8] text-right">amount</th>
                  <th className="py-3 px-5 text-[10px] font-black uppercase tracking-widest text-[#94A3B8] text-center">status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]/60">
                {recentTransactions.map((col) => (
                  <tr key={col.id} className="hover:bg-[#F4F7FC]/50 transition-colors">
                    <td className="py-3.5 px-5">
                      <span className="font-extrabold text-[#1E67FC] text-[10px] bg-[#1E67FC]/5 px-2 py-0.5 rounded-md border border-[#1E67FC]/10 tracking-wider">
                        #{col.id.substring(col.id.length - 8).toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-xs font-semibold text-[#475569]">
                      {new Date(col.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-3.5 px-5 font-bold text-xs text-[#0F172A]">
                      {col.church?.name ?? 'Unassigned'}
                    </td>
                    <td className="py-3.5 px-5 font-extrabold text-sm text-slate-900 text-right">
                      GH₵ {col.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Verified</span>
                      </span>
                    </td>
                  </tr>
                ))}

                {recentTransactions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center">
                      <div className="flex flex-col items-center justify-center py-4">
                        <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 mb-3 shadow-inner">
                          <Wallet size={20} weight="duotone" className="text-slate-400" />
                        </div>
                        <h4 className="text-base font-bold text-slate-800 tracking-tight">No finance recorded yet</h4>
                        <p className="text-xs text-slate-400 mt-1 max-w-[280px] mx-auto leading-relaxed">
                          When finance entries are recorded by churches in your region, they will appear here.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}