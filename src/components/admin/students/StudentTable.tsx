'use client';

import React, { useState, useMemo } from 'react';
import { PencilSimple, TrashSimple, User, EnvelopeSimple, Phone, CaretLeft, CaretRight } from '@phosphor-icons/react';

interface Member {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  studentId?: string | null;
  department?: string | null;
  levelYear?: string | null;
  status: string;
  isLeader: boolean;
  position?: string | null;
  church?: { name: string };
}

interface StudentTableProps {
  members: Member[];
  role: string | null;
  onEdit: (member: Member) => void;
  onDelete: (id: string) => void;
  /** Bump this value (e.g. a counter or stringified filters) to reset page to 1. */
  filterKey?: string | number;
}

const PAGE_SIZE = 15;

export function StudentTable({ members, role, onEdit, onDelete, filterKey }: StudentTableProps) {
  const isLocalAdmin = role === 'LOCAL_ADMIN';
  const [currentPage, setCurrentPage] = useState(1);

  // Reset to page 1 when filters change
  const prevFilterKeyRef = React.useRef(filterKey);
  if (filterKey !== prevFilterKeyRef.current) {
    prevFilterKeyRef.current = filterKey;
    if (currentPage !== 1) setCurrentPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(members.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedMembers = useMemo(() => {
    const start = (safeCurrentPage - 1) * PAGE_SIZE;
    return members.slice(start, start + PAGE_SIZE);
  }, [members, safeCurrentPage]);

  const startIdx = (safeCurrentPage - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(safeCurrentPage * PAGE_SIZE, members.length);

  // Page numbers to display: first, last, and neighbors of current
  const pageNumbers = useMemo(() => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safeCurrentPage > 3) pages.push("ellipsis");
      const start = Math.max(2, safeCurrentPage - 1);
      const end = Math.min(totalPages - 1, safeCurrentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (safeCurrentPage < totalPages - 2) pages.push("ellipsis");
      pages.push(totalPages);
    }
    return pages;
  }, [totalPages, safeCurrentPage]);

  return (
    <div className="card-premium !p-0">
      <div className="overflow-x-auto">
        <table className="ds-table w-full border-collapse">
          <thead>
            <tr>
              <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Member</th>
              <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Contact</th>
              <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Level</th>
              <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Department</th>
              <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Status</th>
              <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Role</th>
              {isLocalAdmin && (
                <th className="bg-slate-50/50 p-6 text-right text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {paginatedMembers.length > 0 ? (
              paginatedMembers.map((member) => (
                <tr key={member.id} className="border-b border-black/5 last:border-0 hover:bg-slate-50/40 transition-colors">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#EBF2FF] flex items-center justify-center">
                        <User size={16} weight="duotone" className="text-[#1E67FC]" />
                      </div>
                      <div>
                        <span className="font-bold text-[#0F172A] text-xs block">{member.name}</span>
                        {member.studentId && (
                          <span className="text-[10px] font-semibold text-slate-400">{member.studentId}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="space-y-1">
                      {member.email && (
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <EnvelopeSimple size={10} weight="duotone" />{member.email}
                        </span>
                      )}
                      {member.phone && (
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Phone size={10} weight="duotone" />{member.phone}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-6">
                    <span className="text-xs font-semibold text-slate-600">{member.levelYear || '—'}</span>
                  </td>
                  <td className="p-6">
                    <span className="text-xs font-semibold text-slate-600">{member.department || '—'}</span>
                  </td>
                  <td className="p-6">
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded ${
                      member.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' :
                      member.status === 'INACTIVE' ? 'bg-slate-100 text-slate-500' :
                      'bg-amber-50 text-amber-600'
                    }`}>
                      {member.status}
                    </span>
                  </td>
                  <td className="p-6">
                    <span className="text-xs font-semibold text-slate-600">
                      {member.isLeader ? (member.position || 'Leader') : 'Member'}
                    </span>
                  </td>
                  {isLocalAdmin && (
                    <td className="p-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEdit(member)}
                          className="p-2 rounded-[10px] text-[#475569] hover:bg-[#F4F7FC] hover:text-[#1E67FC] transition-all"
                        >
                          <PencilSimple size={16} weight="duotone" />
                        </button>
                        <button
                          onClick={() => onDelete(member.id)}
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
                <td colSpan={isLocalAdmin ? 7 : 6} className="py-12 text-center">
                  <User size={32} weight="duotone" className="text-[#94A3B8] mx-auto mb-3" />
                  <p className="text-xs font-bold text-[#94A3B8]">No members found</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-slate-50/30 border-t border-black/5">
        <span className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">
          Showing {startIdx}–{endIdx} of {members.length} members
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safeCurrentPage === 1}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-white text-slate-400 hover:text-[#1E67FC] hover:bg-[#EBF2FF] disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-slate-400 border border-black/5 transition-all"
            title="Previous Page"
          >
            <CaretLeft size={16} weight="duotone" />
          </button>
          {pageNumbers.map((page, i) =>
            page === "ellipsis" ? (
              <span key={`ellipsis-${i}`} className="px-1.5 text-xs font-bold text-[#94A3B8]">
                …
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`min-w-[36px] h-9 rounded-xl flex items-center justify-center text-[11px] font-extrabold transition-all ${
                  page === safeCurrentPage
                    ? 'bg-[#1E67FC] text-white border border-[#1E67FC]'
                    : 'bg-white text-[#475569] hover:text-[#1E67FC] hover:bg-[#EBF2FF] border border-black/5'
                }`}
              >
                {page}
              </button>
            )
          )}
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safeCurrentPage === totalPages}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-white text-slate-400 hover:text-[#1E67FC] hover:bg-[#EBF2FF] disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-slate-400 border border-black/5 transition-all"
            title="Next Page"
          >
            <CaretRight size={16} weight="duotone" />
          </button>
        </div>
      </div>
    </div>
  );
}
