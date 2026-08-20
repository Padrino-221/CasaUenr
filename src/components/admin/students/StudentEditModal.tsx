'use client';

import React, { useState } from 'react';
import { SpinnerGap } from '@phosphor-icons/react';
import Modal from '@/components/ui/Modal';
import CustomDropdown from '@/components/ui/CustomDropdown';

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

interface StudentEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (id: string, data: Record<string, unknown>) => void;
  editingMember: Member | null;
  isSubmitting: boolean;
}

export function StudentEditModal({ isOpen, onClose, onSubmit, editingMember, isSubmitting }: StudentEditModalProps) {
  const [name, setName] = useState(editingMember?.name ?? '');
  const [email, setEmail] = useState(editingMember?.email ?? '');
  const [phone, setPhone] = useState(editingMember?.phone ?? '');
  const [studentId, setStudentId] = useState(editingMember?.studentId ?? '');
  const [department, setDepartment] = useState(editingMember?.department ?? '');
  const [levelYear, setLevelYear] = useState(editingMember?.levelYear ?? '');
  const [status, setStatus] = useState(editingMember?.status ?? 'ACTIVE');
  const [isLeader, setIsLeader] = useState(editingMember?.isLeader ?? false);
  const [position, setPosition] = useState(editingMember?.position ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    onSubmit(editingMember.id, { name, email, phone, studentId, department, levelYear, status, isLeader, position });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Member" maxWidth="max-w-lg" overflowVisible>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Full Name *</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A]"
            required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A]" />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A]" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Student ID</label>
            <input type="text" value={studentId} onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A]" />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Department</label>
            <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A]" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <CustomDropdown label="Level/Year" value={levelYear} onChange={setLevelYear}
            options={[
              { label: 'Select Level', value: '' },
              { label: 'Level 100', value: '100' },
              { label: 'Level 200', value: '200' },
              { label: 'Level 300', value: '300' },
              { label: 'Level 400', value: '400' },
            ]} />
          <CustomDropdown label="Status" value={status} onChange={setStatus}
            options={[
              { label: 'Active', value: 'ACTIVE' },
              { label: 'Inactive', value: 'INACTIVE' },
              { label: 'Graduated', value: 'GRADUATED' },
            ]} />
        </div>

        <div className="flex items-center gap-3">
          <input type="checkbox" id="editIsLeader" checked={isLeader} onChange={(e) => setIsLeader(e.target.checked)}
            className="w-4 h-4 rounded border-black/10 text-[#1E67FC] focus:ring-[#1E67FC]" />
          <label htmlFor="editIsLeader" className="text-xs font-bold text-slate-600">Is Leader</label>
        </div>

        {isLeader && (
          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Position</label>
            <input type="text" value={position} onChange={(e) => setPosition(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A]" />
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <button type="button" onClick={onClose} className="flex-1 px-6 h-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-[14px] font-black text-xs uppercase tracking-widest transition-all">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="flex-[2] px-6 h-12 bg-[#1E67FC] hover:bg-[#0F53D6] text-white rounded-[14px] font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/10 transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2">
            {isSubmitting ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
