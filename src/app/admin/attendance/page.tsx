'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from "next/link";
import {
  CaretRight,
  Plus,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { useSession } from "next-auth/react";
import { HeaderSkeleton, TableAreaSkeleton } from "@/components/ui/Skeleton";
import Modal from "@/components/ui/Modal";
import CustomDropdown from "@/components/ui/CustomDropdown";
import CustomDateTimePicker from "@/components/ui/CustomDateTimePicker";
import { Pagination } from "@/components/ui/Pagination";
import AttendanceInsights from "@/components/admin/attendance/AttendanceInsights";

export default function AttendancePage() {
  const { data: session } = useSession();
  const [sessions, setSessions] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchTitle, setSearchTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [activeTab, setActiveTab] = useState<'sessions' | 'insights'>('sessions');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [category, setCategory] = useState('Sunday Service');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date());
  const [venue, setVenue] = useState('');

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/attendance/sessions');
      const data = await res.json();
      if (res.ok) {
        setSessions(data);
      }
    } catch {
      console.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/attendance/sessions')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setSessions(data);
      })
      .catch(() => console.error('Failed to load sessions'))
      .finally(() => setLoading(false));
  }, []);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/attendance/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, title, date: date.toISOString(), venue })
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchSessions();
        setTitle('');
        setVenue('');
      }
    } catch {
      console.error('Failed to create session');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && sessions.length === 0) {
    return (
      <div className="space-y-8 w-full stagger-fade-in">
        <HeaderSkeleton />
        <TableAreaSkeleton />
      </div>
    );
  }

  const isLocalAdmin = session?.user?.role === 'LOCAL_ADMIN';

  const uniqueCategories = Array.from(
    new Set(sessions.map((s) => (s.category as string)).filter(Boolean))
  ) as string[];

  const categoryOptions = [
    { label: 'All Categories', value: 'ALL' },
    ...uniqueCategories.map(c => ({ label: c, value: c }))
  ];

  const filteredSessions = sessions.filter((sessionItem) => {
    const matchesTitle = searchTitle.trim() === '' ||
      ((sessionItem.title as string) || '').toLowerCase().includes(searchTitle.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' ||
      sessionItem.category === selectedCategory;
    return matchesTitle && matchesCategory;
  });

  const totalItems = filteredSessions.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedSessions = filteredSessions.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="space-y-8 w-full max-w-[1400px] mx-auto stagger-fade-in">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">Attendance</h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">Manage attendance</p>
          </div>

          <div className="flex items-center gap-4 flex-wrap justify-end">
            <nav className="flex bg-slate-100 rounded-xl p-1" role="tablist">
              <button
                role="tab"
                aria-selected={activeTab === 'sessions'}
                onClick={() => setActiveTab('sessions')}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'sessions' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Sessions
              </button>
              <button
                role="tab"
                aria-selected={activeTab === 'insights'}
                onClick={() => setActiveTab('insights')}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'insights' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Insights
              </button>
            </nav>
            {isLocalAdmin && activeTab === 'sessions' && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn-lux-primary"
              >
                <Plus size={20} weight="bold" />
                <span>New Session</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {activeTab === 'sessions' ? (
        <>
          {sessions.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-4 bg-white border border-black/5 p-4 rounded-[24px] items-center justify-between overflow-visible">
              <div className="flex items-center gap-3 w-full md:w-80">
                <div className="relative w-full">
                  <input
                    type="text"
                    value={searchTitle}
                    onChange={(e) => { setCurrentPage(1); setSearchTitle(e.target.value); }}
                    placeholder="Filter by title..."
                    className="w-full pl-4 pr-4 py-3.5 bg-white border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-xs text-[#0F172A] placeholder-slate-400"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="w-full sm:w-64">
                  <CustomDropdown
                    value={selectedCategory}
                    onChange={(v) => { setCurrentPage(1); setSelectedCategory(v); }}
                    options={categoryOptions}
                  />
                </div>
                {(searchTitle || selectedCategory !== 'ALL') && (
                  <button
                    onClick={() => { setCurrentPage(1); setSearchTitle(''); setSelectedCategory('ALL'); }}
                    className="px-4 py-3.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shrink-0"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          )}

          {sessions.length > 0 ? (
            <div className="card table-card !rounded-[24px] border-black/5">
              <div className="overflow-x-auto">
                <table className="ds-table w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Session</th>
                      <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Date</th>
                      <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Venue</th>
                      <th className="bg-slate-50/50 p-6 text-right text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Access</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(paginatedSessions as Record<string, unknown>[]).length > 0 ? (
                      (paginatedSessions as Record<string, unknown>[]).map((sessionItem) => (
                        <tr key={sessionItem.id as string} className="border-b border-black/5 last:border-0 hover:bg-slate-50/40 transition-colors">
                          <td className="p-6">
                            <div className="flex flex-col">
                              <span className="font-bold text-[#0F172A]">{(sessionItem.title as string) || 'Untitled Session'}</span>
                              <span className="text-[9px] text-[#1E67FC] uppercase font-black tracking-widest mt-0.5 w-fit bg-[#EBF2FF] px-1.5 py-0.5 rounded">
                                {sessionItem.category as string}
                              </span>
                            </div>
                          </td>
                          <td className="p-6">
                            <span className="text-slate-500 font-extrabold text-xs">
                              {new Date(sessionItem.date as string).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                            </span>
                          </td>
                          <td className="p-6">
                            <span className="font-semibold text-xs text-[#0F172A]">{(sessionItem.venue as string) || 'TBA'}</span>
                          </td>
                          <td className="p-6 text-right">
                            <Link
                              href={`/admin/attendance/${sessionItem.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EBF2FF] hover:bg-[#1E67FC] text-[#1E67FC] hover:text-white rounded-xl font-black text-[10px] uppercase tracking-widest transition-all"
                            >
                              <span>Enter</span>
                              <CaretRight size={12} weight="bold" />
                            </Link>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-slate-400 font-bold text-xs border-none">
                          No matching sessions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                startItem={startIndex + 1}
                endItem={endIndex}
                totalItems={totalItems}
                itemLabel="sessions"
                onPrevious={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                onNext={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              />
            </div>
          ) : (
            <div className="w-full py-20 flex flex-col items-center justify-center text-center bg-white rounded-[24px] border border-black/5">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-300 mb-5 shadow-sm border border-black/5">
                <UsersThree size={32} weight="duotone" />
              </div>
              <h3 className="text-lg font-black text-[#0F172A] mb-1">No active sessions found</h3>
              <p className="text-slate-400 text-xs font-extrabold max-w-xs leading-relaxed">Start your first attendance session to begin tracking engagement.</p>
            </div>
          )}
        </>
      ) : (
        <AttendanceInsights />
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="New Session"
        maxWidth="max-w-md"
        overflowVisible={true}
      >
        <form onSubmit={handleCreateSession} className="space-y-5">
          <CustomDropdown
            label="Category"
            value={category}
            onChange={setCategory}
            options={[
              { label: 'Sunday Service', value: 'Sunday Service' },
              { label: 'Bible Study', value: 'Bible Study' },
              { label: 'Prayer Meeting', value: 'Prayer Meeting' },
              { label: 'Midweek Service', value: 'Midweek Service' },
              { label: 'Special Service', value: 'Special Service' }
            ]}
          />

          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Title (Optional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
              placeholder="e.g. Empowerment Sunday"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Venue</label>
            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
              placeholder="e.g. Main Auditorium"
            />
          </div>

          <CustomDateTimePicker
            label="Date & Time"
            value={date}
            onChange={setDate}
          />

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 px-6 h-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-[14px] font-black text-xs uppercase tracking-widest transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-[2] px-6 h-12 bg-[#1E67FC] hover:bg-[#0F53D6] text-white rounded-[14px] font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/10 transition-all disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Session'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
