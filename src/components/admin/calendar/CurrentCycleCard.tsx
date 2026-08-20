'use client';

import React, { useMemo } from 'react';
import { CalendarCheck, PencilSimple, TrashSimple, Plus, ToggleLeft, ToggleRight } from '@phosphor-icons/react';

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
  isCurrent: boolean;
  semesters: Semester[];
}

interface CurrentCycleCardProps {
  currentYear: AcademicYear;
  role?: string;
  onEditYear: (year: AcademicYear) => void;
  onDeleteYear: (id: string) => void;
  onAddSemester: (yearId: string) => void;
  onEditSemester: (sem: Semester) => void;
  onDeleteSemester: (id: string) => void;
  onToggleSemester: (id: string) => void;
}

export function CurrentCycleCard({
  currentYear,
  role,
  onEditYear,
  onDeleteYear,
  onAddSemester,
  onEditSemester,
  onDeleteSemester,
  onToggleSemester,
}: CurrentCycleCardProps) {
  const isLocalAdmin = role === 'LOCAL_ADMIN';

  const semesterProgressMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const sem of currentYear.semesters) {
      if (sem.status === 'ACTIVE') {
        const start = new Date(sem.startDate).getTime();
        const end = new Date(sem.endDate).getTime();
        const now = new Date().getTime();
        const progress = Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
        map[sem.id] = progress;
      } else {
        map[sem.id] = sem.status === 'CLOSED' ? 100 : 0;
      }
    }
    return map;
  }, [currentYear.semesters]);

  return (
    <div className="bg-white border border-black/5 rounded-[32px] p-6 shadow-premium">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <CalendarCheck size={18} weight="duotone" className="text-[#1E67FC]" />
            <span className="text-[10px] font-black uppercase tracking-widest text-[#1E67FC]">Active Cycle</span>
          </div>
          <h3 className="text-xl font-black text-[#0F172A]">{currentYear.name}</h3>
          <p className="text-sm font-semibold text-slate-400 mt-1">
            {new Date(currentYear.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            {' — '}
            {new Date(currentYear.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        {isLocalAdmin && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEditYear(currentYear)}
              className="p-2 rounded-xl text-slate-400 hover:text-[#1E67FC] hover:bg-[#EBF2FF] transition-all"
            >
              <PencilSimple size={16} weight="duotone" />
            </button>
            <button
              onClick={() => onDeleteYear(currentYear.id)}
              className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
            >
              <TrashSimple size={16} weight="duotone" />
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {currentYear.semesters.map((sem) => (
          <div key={sem.id} className="p-4 bg-slate-50/50 border border-black/5 rounded-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${sem.status === 'ACTIVE' ? 'bg-emerald-500' : sem.status === 'CLOSED' ? 'bg-slate-300' : 'bg-amber-400'}`} />
                <span className="text-sm font-bold text-[#0F172A]">{sem.name}</span>
                <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                  sem.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-600' :
                  sem.status === 'CLOSED' ? 'bg-slate-100 text-slate-500' :
                  'bg-amber-100 text-amber-600'
                }`}>
                  {sem.status}
                </span>
              </div>
              {isLocalAdmin && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onToggleSemester(sem.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#1E67FC] hover:bg-[#EBF2FF] transition-all"
                    title={sem.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                  >
                    {sem.status === 'ACTIVE' ? <ToggleRight size={18} weight="duotone" className="text-emerald-500" /> : <ToggleLeft size={18} weight="duotone" />}
                  </button>
                  <button
                    onClick={() => onEditSemester(sem)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#1E67FC] hover:bg-[#EBF2FF] transition-all"
                  >
                    <PencilSimple size={14} weight="duotone" />
                  </button>
                  <button
                    onClick={() => onDeleteSemester(sem.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
                  >
                    <TrashSimple size={14} weight="duotone" />
                  </button>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-400">
              <span>{new Date(sem.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
              <span>—</span>
              <span>{new Date(sem.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
            </div>
            {sem.status === 'ACTIVE' && (
              <div className="mt-3 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1E67FC] rounded-full transition-all duration-500"
                  style={{ width: `${semesterProgressMap[sem.id] || 0}%` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {isLocalAdmin && (
        <button
          onClick={() => onAddSemester(currentYear.id)}
          className="mt-4 w-full py-3 border-2 border-dashed border-black/10 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-400 hover:text-[#1E67FC] hover:border-[#1E67FC]/30 transition-all flex items-center justify-center gap-2"
        >
          <Plus size={16} weight="bold" />
          <span>Add Semester</span>
        </button>
      )}
    </div>
  );
}
