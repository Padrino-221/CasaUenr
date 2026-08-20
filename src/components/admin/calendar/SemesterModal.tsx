'use client';

import React, { useState } from 'react';
import { SpinnerGap } from '@phosphor-icons/react';
import Modal from '@/components/ui/Modal';
import CustomDateTimePicker from '@/components/ui/CustomDateTimePicker';

interface SemesterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; startDate: string; endDate: string }) => void;
  editingSem?: { id: string; name: string; startDate: string; endDate: string } | null;
  isSubmitting?: boolean;
}

const defaultEndDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 120);
  return d;
};

export function SemesterModal({ isOpen, onClose, onSubmit, editingSem, isSubmitting = false }: SemesterModalProps) {
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(defaultEndDate);
  const [prevOpen, setPrevOpen] = useState(isOpen);
  const [prevEditingSem, setPrevEditingSem] = useState(editingSem);
  // Reset form when modal opens or editingSem changes
  if (isOpen && (editingSem !== prevEditingSem || prevOpen !== isOpen)) {
    setPrevOpen(isOpen);
    setPrevEditingSem(editingSem);
    if (editingSem) {
      setName(editingSem.name);
      setStartDate(new Date(editingSem.startDate));
      setEndDate(new Date(editingSem.endDate));
    } else {
      setName('');
      setStartDate(new Date());
      setEndDate(defaultEndDate());
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingSem ? 'Edit Semester' : 'Add Semester'}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-[11px] uppercase font-black text-slate-500 tracking-widest block ml-1">
            Semester Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
            placeholder="e.g. First Semester"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <CustomDateTimePicker
            label="Start Date"
            value={startDate}
            onChange={setStartDate}
          />
          <CustomDateTimePicker
            label="End Date"
            value={endDate}
            onChange={setEndDate}
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-6 h-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-[14px] font-black text-xs uppercase tracking-widest transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-[2] px-6 h-12 bg-[#1E67FC] hover:bg-[#0F53D6] text-white rounded-[14px] font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/10 transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {isSubmitting ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
            {isSubmitting ? 'Saving...' : editingSem ? 'Save Changes' : 'Add Semester'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
