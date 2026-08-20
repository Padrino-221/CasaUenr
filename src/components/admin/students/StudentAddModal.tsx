'use client';

import React, { useState } from 'react';
import { SpinnerGap } from '@phosphor-icons/react';
import Modal from '@/components/ui/Modal';
import CustomDropdown from '@/components/ui/CustomDropdown';

interface StudentAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Record<string, unknown>) => void;
  isSubmitting: boolean;
}

export function StudentAddModal({ isOpen, onClose, onSubmit, isSubmitting }: StudentAddModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  const [levelYear, setLevelYear] = useState('');
  const [status, setStatus] = useState('ACTIVE');
  const [isLeader, setIsLeader] = useState(false);
  const [position, setPosition] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, email, phone, studentId, department, levelYear, status, isLeader, position });
    setName(''); setEmail(''); setPhone(''); setStudentId(''); setDepartment('');
    setLevelYear(''); setStatus('ACTIVE'); setIsLeader(false); setPosition('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Member" maxWidth="max-w-lg" overflowVisible>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Full Name *</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
            placeholder="e.g. John Mensah" required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
              placeholder="john@example.com" />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
              placeholder="+233 24 000 0000" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Student ID</label>
            <input type="text" value={studentId} onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
              placeholder="e.g. UEB3227523" />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Department</label>
            <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
              placeholder="e.g. IT" />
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
          <input type="checkbox" id="isLeader" checked={isLeader} onChange={(e) => setIsLeader(e.target.checked)}
            className="w-4 h-4 rounded border-black/10 text-[#1E67FC] focus:ring-[#1E67FC]" />
          <label htmlFor="isLeader" className="text-xs font-bold text-slate-600">Is Leader</label>
        </div>

        {isLeader && (
          <div className="space-y-2">
            <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Position</label>
            <input type="text" value={position} onChange={(e) => setPosition(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
              placeholder="e.g. President" />
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <button type="button" onClick={onClose} className="flex-1 px-6 h-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-[14px] font-black text-xs uppercase tracking-widest transition-all">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="flex-[2] px-6 h-12 bg-[#1E67FC] hover:bg-[#0F53D6] text-white rounded-[14px] font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/10 transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2">
            {isSubmitting ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
            {isSubmitting ? 'Adding...' : 'Add Member'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
