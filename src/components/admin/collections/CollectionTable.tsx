'use client';

import React from 'react';
import { PencilSimple, TrashSimple, Wallet } from '@phosphor-icons/react';

interface Transaction {
  id: string;
  amount: number;
  type: string;
  category: string;
  description?: string | null;
  date: string;
  member?: { name: string } | null;
}

interface CollectionTableProps {
  collections: Transaction[];
  role: string | null;
  onEdit: (col: Transaction) => void;
  onDelete: (id: string) => void;
}

export function CollectionTable({ collections, role, onEdit, onDelete }: CollectionTableProps) {
  const isLocalAdmin = role === 'LOCAL_ADMIN';

  return (
    <div className="card-premium !p-0">
      <div className="overflow-x-auto">
        <table className="ds-table w-full border-collapse">
          <thead>
            <tr>
              <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Category</th>
              <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Member</th>
              <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Date</th>
              <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Type</th>
              <th className="bg-slate-50/50 p-6 text-right text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Amount</th>
              {isLocalAdmin && (
                <th className="bg-slate-50/50 p-6 text-right text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {collections.length > 0 ? (
              collections.map((col) => (
                <tr key={col.id} className="border-b border-black/5 last:border-0 hover:bg-slate-50/40 transition-colors">
                  <td className="p-6">
                    <span className="font-bold text-[#0F172A] text-xs">{col.category.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="p-6">
                    <span className="text-xs text-slate-500 font-semibold">{col.member?.name || 'Institutional'}</span>
                  </td>
                  <td className="p-6">
                    <span className="text-slate-500 font-extrabold text-xs">
                      {new Date(col.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </span>
                  </td>
                  <td className="p-6">
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded ${
                      col.type === 'INCOME' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                    }`}>
                      {col.type}
                    </span>
                  </td>
                  <td className="p-6 text-right">
                    <span className={`font-black text-xs ${col.type === 'INCOME' ? 'text-[#1E67FC]' : 'text-red-500'}`}>
                      {col.type === 'INCOME' ? '+' : '-'}GH₵ {col.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  {isLocalAdmin && (
                    <td className="p-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEdit(col)}
                          className="p-2 rounded-[10px] text-[#475569] hover:bg-[#F4F7FC] hover:text-[#1E67FC] transition-all"
                        >
                          <PencilSimple size={16} weight="duotone" />
                        </button>
                        <button
                          onClick={() => onDelete(col.id)}
                          className="p-2 rounded-[10px] text-[#475569] hover:bg-red-50 hover:text-red-500 transition-all"
                        >
                          <TrashSimple size={16} weight="duotone" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={isLocalAdmin ? 6 : 5} className="py-12 text-center">
                  <Wallet size={32} weight="duotone" className="text-[#94A3B8] mx-auto mb-3" />
                  <p className="text-xs font-bold text-[#94A3B8]">No transactions found</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
