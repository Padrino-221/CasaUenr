'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { Plus, MagnifyingGlass, DownloadSimple, Link, Copy, CheckCircle, XCircle, SpinnerGap } from '@phosphor-icons/react';
import { StudentTable } from './StudentTable';
import { StudentAddModal } from './StudentAddModal';
import { StudentEditModal } from './StudentEditModal';
import { useStudents } from '@/hooks/useStudents';
import CustomDropdown from '@/components/ui/CustomDropdown';
import { generateRegistrationLink, revokeRegistrationLink } from '@/app/admin/members/actions';
import Portal from '@/components/ui/Portal';
import { useToast, ToastContainer } from '@/components/ui/Toast';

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
}

interface RegistrationLink {
  id: string;
  token: string;
  expiresAt: string | Date;
  maxSubmissions: number;
  submissionCount: number;
  active: boolean;
  createdAt: string | Date;
}

interface StudentListProps {
  initialMembers: Member[];
  role: string | null;
  registrationLinks?: RegistrationLink[];
}

export default function StudentList({ initialMembers, role, registrationLinks = [] }: StudentListProps) {
  const { isSubmitting, createStudent, updateStudent, deleteStudent } = useStudents();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [links, setLinks] = useState<RegistrationLink[]>(registrationLinks);
  const [generating, setGenerating] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const toast = useToast();

  const isLocalAdmin = role === 'LOCAL_ADMIN';

  const activeLink = links.find(l => l.active && new Date(l.expiresAt) > new Date());

  const handleGenerateLink = useCallback(async (expiresInDays: number) => {
    setGenerating(true);
    try {
      const newLink = await generateRegistrationLink(expiresInDays);
      setLinks(prev => [newLink, ...prev]);
      toast.success(`Registration link generated (${expiresInDays} days)`);
    } catch (err) {
      toast.error((err as Error).message || 'Failed to generate link');
    }
    setGenerating(false);
  }, [toast]);

  const handleRevokeLink = useCallback(async (linkId: string) => {
    setRevoking(true);
    try {
      await revokeRegistrationLink(linkId);
      setLinks(prev => prev.map(l => l.id === linkId ? { ...l, active: false } : l));
      toast.success('Link deactivated');
    } catch {
      toast.error('Failed to deactivate link');
    }
    setRevoking(false);
  }, [toast]);

  const handleCopyLink = useCallback((token: string) => {
    const url = `${window.location.origin}/register/${token}`;
    navigator.clipboard.writeText(url);
    setCopiedToken(token);
    toast.success('Link copied to clipboard!');
    setTimeout(() => setCopiedToken(null), 2000);
  }, [toast]);

  const filteredMembers = useMemo(() =>
    initialMembers.filter(m => {
      if (filterStatus && m.status !== filterStatus) return false;
      if (filterLevel && m.levelYear !== filterLevel) return false;
      const q = searchQuery.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        (m.email || '').toLowerCase().includes(q) ||
        (m.phone || '').includes(q) ||
        (m.studentId || '').toLowerCase().includes(q) ||
        (m.department || '').toLowerCase().includes(q)
      );
    }),
    [initialMembers, searchQuery, filterStatus, filterLevel]
  );

  // Key that changes when filters change, used to reset pagination in StudentTable
  const filterKey = `${searchQuery}|${filterStatus}|${filterLevel}`;

  const handleExport = () => {
    const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const csvContent = "Name,Email,Phone,Student ID,Department,Level,Status,Role\n" +
      filteredMembers.map(m =>
        `${escapeCsv(m.name)},${escapeCsv(m.email || '')},${escapeCsv(m.phone || '')},${escapeCsv(m.studentId || '')},${escapeCsv(m.department || '')},${escapeCsv(m.levelYear || '')},${escapeCsv(m.status)},${escapeCsv(m.isLeader ? (m.position || 'Leader') : 'Member')}`
      ).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'members-directory.csv';
    a.click();
  };

  return (
    <>
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">Members</h1>
            <p className="text-xs uppercase font-black text-slate-500 tracking-widest mt-2.5">Manage members</p>
          </div>
          <div className="actions-cluster">
            <button className="btn-glass-alt" onClick={handleExport}>
              <DownloadSimple size={18} weight="duotone" />
              <span>Export</span>
            </button>
            {isLocalAdmin && (
              <>
                <button className="btn-glass-alt" onClick={() => setShowLinkModal(true)}>
                  <Link size={18} weight="duotone" />
                  <span>Share Link</span>
                </button>
                <button className="btn-lux-primary" onClick={() => setShowAddModal(true)}>
                  <Plus size={18} weight="duotone" />
                  <span>Add Member</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-white border border-black/5 p-4 rounded-[24px] mb-6 overflow-visible">
        <div className="relative w-full lg:w-[280px]">
          <MagnifyingGlass size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" weight="duotone" />
          <input
            type="text"
            placeholder="Search members..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
          <div className="w-full sm:w-[140px]">
            <CustomDropdown
              placeholder="Status"
              value={filterStatus}
              onChange={setFilterStatus}
              options={[
                { label: 'All Statuses', value: '' },
                { label: 'Active', value: 'ACTIVE' },
                { label: 'Inactive', value: 'INACTIVE' },
                { label: 'Graduated', value: 'GRADUATED' },
              ]}
            />
          </div>
          <div className="w-full sm:w-[140px]">
            <CustomDropdown
              placeholder="Level"
              value={filterLevel}
              onChange={setFilterLevel}
              options={[
                { label: 'All Levels', value: '' },
                { label: 'Level 100', value: '100' },
                { label: 'Level 200', value: '200' },
                { label: 'Level 300', value: '300' },
                { label: 'Level 400', value: '400' },
              ]}
            />
          </div>
        </div>
      </div>

      <StudentTable
        members={filteredMembers}
        role={role}
        onEdit={(m) => { setEditingMember(m); setShowEditModal(true); }}
        onDelete={deleteStudent}
        filterKey={filterKey}
      />

      <StudentAddModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={createStudent}
        isSubmitting={isSubmitting}
      />

      <StudentEditModal
        key={editingMember?.id ?? 'no-member'}
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setEditingMember(null); }}
        onSubmit={updateStudent}
        editingMember={editingMember}
        isSubmitting={isSubmitting}
      />

      <ToastContainer toasts={toast.toasts} onDismiss={toast.dismiss} />

      {/* Registration Link Modal */}
      {showLinkModal && (
        <Portal>
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4" onClick={() => setShowLinkModal(false)}>
            <div className="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-md" />
            <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg p-6 space-y-5 relative z-10 animate-in zoom-in-[0.98] fade-in slide-in-from-bottom-5 duration-500 ease-out" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-[#0F172A]">Share Registration Link</h2>
              <button onClick={() => setShowLinkModal(false)} className="p-1 rounded-lg hover:bg-slate-100">
                <XCircle size={20} weight="fill" className="text-slate-400" />
              </button>
            </div>

            <p className="text-sm font-semibold text-[#475569]">
              Generate a link for members to self-register. Share it in your church WhatsApp group.
            </p>

            {/* Active Link */}
            {activeLink && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-[16px] p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={16} weight="fill" className="text-emerald-500" />
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-700">Active Link</span>
                </div>
                <div className="flex items-center gap-2 bg-white rounded-[12px] border border-emerald-200 p-2">
                  <input
                    readOnly
                    value={`${typeof window !== 'undefined' ? window.location.origin : ''}/register/${activeLink.token}`}
                    className="flex-1 text-xs font-semibold text-[#0F172A] bg-transparent outline-none px-2 truncate"
                  />
                  <button
                    onClick={() => handleCopyLink(activeLink.token)}
                    className="shrink-0 p-2 rounded-[10px] bg-emerald-500 text-white hover:bg-emerald-600 transition-all"
                  >
                    {copiedToken === activeLink.token ? <CheckCircle size={16} weight="fill" /> : <Copy size={16} weight="bold" />}
                  </button>
                </div>
                <div className="flex items-center gap-4 mt-3 text-[11px] font-bold text-emerald-600">
                  <span>{activeLink.submissionCount} registrations</span>
                  <span>Expires {new Date(activeLink.expiresAt).toLocaleDateString()}</span>
                </div>
                <button
                  onClick={() => handleRevokeLink(activeLink.id)}
                  disabled={revoking}
                  className="mt-3 text-[11px] font-bold text-red-500 hover:text-red-600 underline disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {revoking ? <SpinnerGap size={12} weight="bold" className="animate-spin" /> : null}
                  {revoking ? 'Deactivating…' : 'Deactivate this link'}
                </button>
              </div>
            )}

            {/* Generate New */}
            <div className="border-t border-[#E2E8F0] pt-4">
              <p className="text-xs font-bold text-[#475569] mb-3">Generate a new link:</p>
              <div className="grid grid-cols-3 gap-2">
                {[7, 30, 90].map((days) => (
                  <button
                    key={days}
                    onClick={() => handleGenerateLink(days)}
                    disabled={generating}
                    className="px-3 py-2.5 rounded-[12px] bg-[#1E67FC] text-white text-xs font-black uppercase tracking-widest hover:bg-[#0F53D6] transition-all disabled:opacity-50"
                  >
                    {generating ? <SpinnerGap size={14} className="animate-spin mx-auto" /> : `${days} days`}
                  </button>
                ))}
              </div>
            </div>

            {/* History */}
            {links.length > 0 && (
              <div className="border-t border-[#E2E8F0] pt-4 max-h-48 overflow-y-auto">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] mb-2">Link History</p>
                {links.map((link) => (
                  <div key={link.id} className="flex items-center justify-between py-2 border-b border-[#F1F5F9] last:border-0">
                    <div>
                      <span className={`inline-block w-1.5 h-1.5 rounded-full mr-2 ${link.active && new Date(link.expiresAt) > new Date() ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      <span className="text-xs font-semibold text-[#0F172A]">{link.submissionCount} submissions</span>
                    </div>
                    <span className="text-[10px] font-bold text-[#94A3B8]">
                      {new Date(link.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Portal>
      )}
    </>
  );
}
