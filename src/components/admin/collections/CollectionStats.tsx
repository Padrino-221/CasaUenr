'use client';

import React from 'react';
import { TrendUp, TrendDown, Wallet } from '@phosphor-icons/react';

interface CollectionStatsProps {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export function CollectionStats({ totalIncome, totalExpense, balance }: CollectionStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <div className="card-premium p-5 !flex-row !items-center gap-4">
        <div className="w-12 h-12 rounded-[14px] bg-[#10B981] text-white flex items-center justify-center shrink-0">
          <TrendUp size={22} weight="duotone" />
        </div>
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">Total Income</span>
          <p className="text-lg font-black text-[#0F172A]">GH₵ {totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        </div>
      </div>
      <div className="card-premium p-5 !flex-row !items-center gap-4">
        <div className="w-12 h-12 rounded-[14px] bg-[#FF6B4A] text-white flex items-center justify-center shrink-0">
          <TrendDown size={22} weight="duotone" />
        </div>
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">Total Expense</span>
          <p className="text-lg font-black text-[#0F172A]">GH₵ {totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        </div>
      </div>
      <div className="card-premium p-5 !flex-row !items-center gap-4">
        <div className="w-12 h-12 rounded-[14px] bg-[#1E67FC] text-white flex items-center justify-center shrink-0">
          <Wallet size={22} weight="duotone" />
        </div>
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">Balance</span>
          <p className="text-lg font-black text-[#0F172A]">GH₵ {balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        </div>
      </div>
    </div>
  );
}
