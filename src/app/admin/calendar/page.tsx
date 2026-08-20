'use client';

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import { CalendarBlank, CalendarCheck, Plus } from '@phosphor-icons/react';
import { useSession } from 'next-auth/react';
import { useCalendar } from '@/hooks/useCalendar';
import { CurrentCycleCard } from '@/components/admin/calendar/CurrentCycleCard';
import { AcademicHistory } from '@/components/admin/calendar/AcademicHistory';
import { YearModal } from '@/components/admin/calendar/YearModal';
import { SemesterModal } from '@/components/admin/calendar/SemesterModal';
import { HeaderSkeleton } from '@/components/ui/Skeleton';

const emptySubscribe = () => () => {};

export default function CalendarPage() {
  const { data: session } = useSession();
  const role = session?.user?.role;
  const { academicYears, loading, fetchCalendar, createYear, updateYear, deleteYear, createSemester, updateSemester, deleteSemester, toggleSemester } = useCalendar();

  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [showYearModal, setShowYearModal] = useState(false);
  const [showEditYearModal, setShowEditYearModal] = useState(false);
  const [showSemModal, setShowSemModal] = useState(false);
  const [showEditSemModal, setShowEditSemModal] = useState(false);

  const [editingYear, setEditingYear] = useState<{ id: string; name: string; startDate: string; endDate: string } | null>(null);
  const [editingSem, setEditingSem] = useState<{ id: string; name: string; startDate: string; endDate: string } | null>(null);
  const [targetYearId, setTargetYearId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (mounted) {
      fetchCalendar();
    }
  }, [mounted, fetchCalendar]);

  if (!mounted) return null;

  const currentYear = academicYears.find(y => y.isCurrent) || academicYears[0];
  const previousYears = academicYears.filter(y => y.id !== currentYear?.id);

  if (loading && academicYears.length === 0) {
    return (
      <div className="space-y-8 w-full stagger-fade-in">
        <HeaderSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8">
          <div className="lg:col-span-7 space-y-8">
            <div className="h-[500px] bg-slate-50/50 border border-black/5 rounded-[32px] animate-pulse" />
          </div>
          <div className="lg:col-span-5">
            <div className="h-[600px] bg-slate-50/50 border border-black/5 rounded-[32px] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  const isLocalAdmin = role === 'LOCAL_ADMIN';

  const handleYearSubmit = async (p: { name: string; startDate: string; endDate: string }) => {
    setIsSubmitting(true);
    await createYear(p);
    setIsSubmitting(false);
    setShowYearModal(false);
  };

  const handleEditYearSubmit = async (p: { name: string; startDate: string; endDate: string }) => {
    if (!editingYear) return;
    setIsSubmitting(true);
    await updateYear(editingYear.id, p);
    setIsSubmitting(false);
    setShowEditYearModal(false);
  };

  const handleSemSubmit = async (p: { name: string; startDate: string; endDate: string }) => {
    setIsSubmitting(true);
    await createSemester(targetYearId, p);
    setIsSubmitting(false);
    setShowSemModal(false);
  };

  const handleEditSemSubmit = async (p: { name: string; startDate: string; endDate: string }) => {
    if (!editingSem) return;
    setIsSubmitting(true);
    await updateSemester(editingSem.id, p);
    setIsSubmitting(false);
    setShowEditSemModal(false);
  };

  return (
    <div className="space-y-8 w-full">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">Calendar</h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">Academic Calendar Configuration</p>
          </div>
          <div className="actions-cluster">
            {isLocalAdmin && (
              <button className="btn-lux-primary" onClick={() => setShowYearModal(true)}>
                <Plus size={18} weight="duotone" />
                <span>New Academic Year</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8">
        <div className="lg:col-span-7 space-y-4 sm:space-y-6 lg:space-y-8">
          {currentYear ? (
            <CurrentCycleCard
              currentYear={currentYear}
              role={role}
              onEditYear={(y) => { setEditingYear(y); setShowEditYearModal(true); }}
              onDeleteYear={deleteYear}
              onAddSemester={(id) => { setTargetYearId(id); setShowSemModal(true); }}
              onEditSemester={(s) => { setEditingSem(s); setShowEditSemModal(true); }}
              onDeleteSemester={deleteSemester}
              onToggleSemester={toggleSemester}
            />
          ) : (
            <div className="bg-white border-2 border-dashed border-black/5 rounded-[32px] p-6 sm:p-10 lg:p-16 text-center">
              <div className="w-20 h-20 bg-slate-50 border border-black/5 rounded-3xl flex items-center justify-center mx-auto mb-8 text-slate-300">
                <CalendarBlank size={36} weight="duotone" />
              </div>
              <h3 className="text-2xl font-black text-[#0F172A] mb-3">No Active Academic Year</h3>
              <p className="text-slate-400 text-sm font-semibold max-w-sm mx-auto leading-relaxed mb-8">
                {isLocalAdmin
                  ? "Add a new academic year to start tracking progress."
                  : "No active academic cycle for this church."}
              </p>
              {isLocalAdmin && (
                <button
                  className="btn-lux-primary h-14 px-10 rounded-2xl flex items-center gap-3 mx-auto"
                  onClick={() => setShowYearModal(true)}
                >
                  <Plus size={20} weight="duotone" />
                  <span>Set Up Year</span>
                </button>
              )}
            </div>
          )}

          <div className="flex gap-4 sm:gap-6 p-4 sm:p-6 lg:p-8 bg-slate-50/50 border border-black/5 rounded-[24px] sm:rounded-[32px] items-center">
            <div className="w-12 h-12 bg-white border border-black/5 rounded-2xl flex items-center justify-center text-[#1E67FC] shrink-0">
              <CalendarCheck size={22} className="text-[#1E67FC]" weight="duotone" />
            </div>
            <div>
              <h4 className="text-xs font-black text-[#0F172A] uppercase tracking-widest">Note</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed font-semibold">
                Only one semester can be <strong className="text-[#1E67FC]">ACTIVE</strong> at a time. Activating a new semester will automatically close the current one.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <AcademicHistory previousYears={previousYears} role={role} onDeleteYear={deleteYear} />
        </div>
      </div>

      <YearModal
        isOpen={showYearModal}
        onClose={() => setShowYearModal(false)}
        isSubmitting={isSubmitting}
        onSubmit={handleYearSubmit}
      />
      <YearModal
        isOpen={showEditYearModal}
        onClose={() => setShowEditYearModal(false)}
        editingYear={editingYear}
        isSubmitting={isSubmitting}
        onSubmit={handleEditYearSubmit}
      />
      <SemesterModal isOpen={showSemModal} onClose={() => setShowSemModal(false)} isSubmitting={isSubmitting} onSubmit={handleSemSubmit} />
      <SemesterModal isOpen={showEditSemModal} onClose={() => setShowEditSemModal(false)} editingSem={editingSem} isSubmitting={isSubmitting} onSubmit={handleEditSemSubmit} />
    </div>
  );
}
