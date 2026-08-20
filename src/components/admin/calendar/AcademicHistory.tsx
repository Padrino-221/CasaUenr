'use client';

import React from 'react';
import { CheckCircle, TrashSimple, Clock } from '@phosphor-icons/react';

interface Semester {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: string;
}

interface AcademicYear {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  semesters: Semester[];
}

interface AcademicHistoryProps {
  previousYears: AcademicYear[];
  role?: string;
  onDeleteYear: (id: string) => void;
}

export function AcademicHistory({ previousYears, role, onDeleteYear }: AcademicHistoryProps) {
  const isLocalAdmin = role === 'LOCAL_ADMIN';

  return (
    <div className="bg-white border border-black/5 rounded-[32px] p-6 shadow-premium">
      <div className="flex items-center gap-2 mb-6">
        <Clock size={18} weight="duotone" className="text-slate-400" />
        <h3 className="text-base font-bold text-[#0F172A]">Academic History</h3>
      </div>

      {previousYears.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm font-bold text-slate-400">No historical records archived</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {previousYears.map((year) => (
            <div key={year.id} className="p-4 bg-slate-50/50 border border-black/5 rounded-2xl flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <CheckCircle size={14} weight="duotone" className="text-slate-400" />
                  <span className="text-sm font-bold text-[#0F172A]">{year.name}</span>
                </div>
                <p className="text-[10px] font-semibold text-slate-400 mt-1 ml-5">
                  {new Date(year.startDate).getFullYear()} — {new Date(year.endDate).getFullYear()}
                  {' · '}{year.semesters.length} semester{year.semesters.length !== 1 ? 's' : ''}
                </p>
              </div>
              {isLocalAdmin && (
                <button
                  onClick={() => onDeleteYear(year.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
                >
                  <TrashSimple size={14} weight="duotone" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
