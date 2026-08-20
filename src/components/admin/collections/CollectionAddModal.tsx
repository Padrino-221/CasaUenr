'use client';

import React, { useState } from 'react';
import { SpinnerGap } from '@phosphor-icons/react';
import Modal from '@/components/ui/Modal';
import CustomDropdown from '@/components/ui/CustomDropdown';
import CustomDateTimePicker from '@/components/ui/CustomDateTimePicker';

interface CollectionAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Record<string, unknown>) => void;
  isSubmitting: boolean;
}

export function CollectionAddModal({ isOpen, onClose, onSubmit, isSubmitting }: CollectionAddModalProps) {
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('INCOME');
  const [category, setCategory] = useState('Offering');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ amount, type, category, description, date: date.toISOString() });
    setAmount('');
    setDescription('');
    setDate(new Date());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Transaction" maxWidth="max-w-md" overflowVisible>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Amount</label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A]"
            placeholder="0.00"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <CustomDropdown
            label="Type"
            value={type}
            onChange={setType}
            options={[
              { label: 'Income', value: 'INCOME' },
              { label: 'Expense', value: 'EXPENSE' },
            ]}
          />
          <CustomDropdown
            label="Category"
            value={category}
            onChange={setCategory}
            options={[
              { label: 'Offering', value: 'Offering' },
              { label: 'Tithe', value: 'Tithe' },
              { label: 'Seed', value: 'Seed' },
              { label: 'Special', value: 'Special' },
              { label: 'Missions', value: 'Missions' },
              { label: 'Welfare', value: 'Welfare' },
              { label: 'Other', value: 'Other' },
            ]}
          />
        </div>

        <CustomDateTimePicker
          label="Date & Time"
          value={date}
          onChange={setDate}
        />

        <div className="space-y-2">
          <label className="text-xs uppercase font-black text-slate-500 tracking-widest block ml-1">Description (Optional)</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
            placeholder="Optional note"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button type="button" onClick={onClose} className="flex-1 px-6 h-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-[14px] font-black text-xs uppercase tracking-widest transition-all">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="flex-[2] px-6 h-12 bg-[#1E67FC] hover:bg-[#0F53D6] text-white rounded-[14px] font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/10 transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2">
            {isSubmitting ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
            {isSubmitting ? 'Adding...' : 'Add Transaction'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
