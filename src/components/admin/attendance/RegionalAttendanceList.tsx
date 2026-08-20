'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  CaretRight,
  UsersThree,
} from '@phosphor-icons/react';
import { Pagination } from '@/components/ui/Pagination';
import CustomDropdown from '@/components/ui/CustomDropdown';
import AttendanceInsights from '@/components/admin/attendance/AttendanceInsights';

interface Session {
  id: string;
  title: string | null;
  category: string | null;
  date: string | Date;
  venue: string | null;
  totalAttendance: number | null;
  totalMales: number | null;
  totalFemales: number | null;
  church?: { name: string; id: string } | null;
}

export default function RegionalAttendanceList({ sessions }: { sessions: unknown[] }) {
  const typedSessions = sessions as Session[];
  const [searchTitle, setSearchTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [activeTab, setActiveTab] = useState<'sessions' | 'insights'>('sessions');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const uniqueCategories = useMemo(() =>
    Array.from(
      new Set(typedSessions.map((s) => s.category).filter(Boolean))
    ) as string[],
    [typedSessions]
  );

  const categoryOptions = [
    { label: 'All Categories', value: 'ALL' },
    ...uniqueCategories.map((c) => ({ label: c, value: c })),
  ];

  const filteredSessions = useMemo(() =>
    typedSessions.filter((session) => {
      const matchesTitle =
        searchTitle.trim() === '' ||
        ((session.title as string) || '')
          .toLowerCase()
          .includes(searchTitle.toLowerCase());
      const matchesCategory =
        selectedCategory === 'ALL' || session.category === selectedCategory;
      return matchesTitle && matchesCategory;
    }),
    [typedSessions, searchTitle, selectedCategory]
  );

  const totalItems = filteredSessions.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedSessions = filteredSessions.slice(startIndex, startIndex + itemsPerPage);

  return (
    <>
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">Attendance</h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">View regional attendance</p>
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
          </div>
        </div>
      </header>

      {activeTab === 'sessions' ? (
        <>
          {typedSessions.length > 0 && (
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

          {typedSessions.length > 0 ? (
            <div className="card table-card !rounded-[24px] border-black/5">
              <div className="overflow-x-auto">
                <table className="ds-table w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Session</th>
                      <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Church</th>
                      <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Date</th>
                      <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Venue</th>
                      <th className="bg-slate-50/50 p-6 text-right text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Attendance</th>
                      <th className="bg-slate-50/50 p-6 text-right text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedSessions.length > 0 ? (
                      paginatedSessions.map((session) => (
                        <tr key={session.id} className="border-b border-black/5 last:border-0 hover:bg-slate-50/40 transition-colors">
                          <td className="p-6">
                            <div className="flex flex-col">
                              <span className="font-bold text-[#0F172A]">{session.title || 'Untitled Session'}</span>
                              <span className="text-[9px] text-[#1E67FC] uppercase font-black tracking-widest mt-0.5 w-fit bg-[#EBF2FF] px-1.5 py-0.5 rounded">
                                {session.category}
                              </span>
                            </div>
                          </td>
                          <td className="p-6">
                            <span className="font-semibold text-xs text-[#0F172A]">{session.church?.name || '—'}</span>
                          </td>
                          <td className="p-6">
                            <span className="text-slate-500 font-extrabold text-xs">
                              {new Date(session.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                            </span>
                          </td>
                          <td className="p-6">
                            <span className="font-semibold text-xs text-[#0F172A]">{session.venue || 'TBA'}</span>
                          </td>
                          <td className="p-6 text-right">
                            <span className="font-extrabold text-sm text-[#0F172A]">
                              {session.totalAttendance !== null ? session.totalAttendance.toLocaleString() : '—'}
                            </span>
                          </td>
                          <td className="p-6 text-right">
                            <Link
                              href={`/admin/regional/attendance/${session.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EBF2FF] hover:bg-[#1E67FC] text-[#1E67FC] hover:text-white rounded-xl font-black text-[10px] uppercase tracking-widest transition-all"
                            >
                              <span>View</span>
                              <CaretRight size={12} weight="bold" />
                            </Link>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400 font-bold text-xs border-none">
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
              <h3 className="text-lg font-black text-[#0F172A] mb-1">No attendance sessions found</h3>
              <p className="text-slate-400 text-xs font-extrabold max-w-xs leading-relaxed">When churches in your region record attendance, it will appear here.</p>
            </div>
          )}
        </>
      ) : (
        <AttendanceInsights />
      )}
    </>
  );
}
