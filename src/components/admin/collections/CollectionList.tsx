'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Plus, MagnifyingGlass, DownloadSimple } from '@phosphor-icons/react';
import { CollectionStats } from './CollectionStats';
import { CollectionTable } from './CollectionTable';
import { CollectionAddModal } from './CollectionAddModal';
import { CollectionEditModal } from './CollectionEditModal';
import { useCollections } from '@/hooks/useCollections';
import CustomDropdown from '@/components/ui/CustomDropdown';
import { Pagination } from '@/components/ui/Pagination';

interface Transaction {
  id: string;
  amount: number;
  type: string;
  category: string;
  description?: string | null;
  date: string;
  member?: { name: string } | null;
  church?: { name: string };
}

interface CollectionListProps {
  initialCollections: Transaction[];
  role: string | null;
}

export default function CollectionList({ initialCollections, role }: CollectionListProps) {
  const { isSubmitting, createCollection, updateCollection, deleteCollection } = useCollections();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCol, setEditingCol] = useState<Transaction | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const isLocalAdmin = role === 'LOCAL_ADMIN';

  const filteredCollections = useMemo(() =>
    initialCollections.filter(col => {
      if (selectedType && col.type !== selectedType) return false;
      const query = searchQuery.toLowerCase();
      return (
        col.category.toLowerCase().includes(query) ||
        (col.member?.name || '').toLowerCase().includes(query) ||
        col.amount.toString().includes(query)
      );
    }),
    [initialCollections, searchQuery, selectedType]
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, selectedType]);

  const totalIncome = useMemo(() =>
    filteredCollections.filter(c => c.type === 'INCOME').reduce((acc, curr) => acc + curr.amount, 0),
    [filteredCollections]
  );

  const totalExpense = useMemo(() =>
    filteredCollections.filter(c => c.type === 'EXPENSE').reduce((acc, curr) => acc + curr.amount, 0),
    [filteredCollections]
  );

  const balance = totalIncome - totalExpense;

  const typeOptions = [
    { label: 'All Types', value: '' },
    { label: 'Income', value: 'INCOME' },
    { label: 'Expense', value: 'EXPENSE' },
  ];

  const handleExport = () => {
    const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const csvContent = "Category,Member,Date,Type,Amount\n" +
      filteredCollections.map(col =>
        `${escapeCsv(col.category)},${escapeCsv(col.member?.name || 'Institutional')},${escapeCsv(new Date(col.date).toLocaleDateString())},${escapeCsv(col.type)},${col.amount}`
      ).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'finance-report.csv';
    a.click();
  };

  const paginatedCollections = useMemo(() => {
    const start = (page - 1) * perPage;
    return filteredCollections.slice(start, start + perPage);
  }, [filteredCollections, page, perPage]);

  const totalPages = Math.ceil(filteredCollections.length / perPage);

  return (
    <>
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">Finance</h1>
            <p className="text-xs uppercase font-black text-slate-500 tracking-widest mt-2.5">Giving and financial records</p>
          </div>
          <div className="actions-cluster">
            <button className="btn-glass-alt" onClick={handleExport}>
              <DownloadSimple size={18} weight="duotone" />
              <span>Export</span>
            </button>
            {isLocalAdmin && (
              <button className="btn-lux-primary" onClick={() => setShowAddModal(true)}>
                <Plus size={18} weight="duotone" />
                <span>Add Transaction</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <CollectionStats totalIncome={totalIncome} totalExpense={totalExpense} balance={balance} />

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white border border-black/5 p-4 rounded-[24px] mb-6 overflow-visible">
        <div className="relative w-full md:w-[320px]">
          <MagnifyingGlass size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" weight="duotone" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <div className="w-full sm:w-[180px]">
            <CustomDropdown
              options={typeOptions}
              value={selectedType}
              onChange={setSelectedType}
              placeholder="All Types"
            />
          </div>
        </div>
      </div>

      <CollectionTable
        collections={paginatedCollections}
        role={role}
        onEdit={(col) => { setEditingCol(col); setShowEditModal(true); }}
        onDelete={deleteCollection}
      />

      <CollectionAddModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={createCollection}
        isSubmitting={isSubmitting}
      />

      <CollectionEditModal
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setEditingCol(null); }}
        onSubmit={updateCollection}
        editingCol={editingCol}
        isSubmitting={isSubmitting}
      />

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        startItem={filteredCollections.length > 0 ? (page - 1) * perPage + 1 : 0}
        endItem={Math.min(page * perPage, filteredCollections.length)}
        totalItems={filteredCollections.length}
        itemLabel="transactions"
        onPrevious={() => setPage(p => Math.max(1, p - 1))}
        onNext={() => setPage(p => Math.min(totalPages, p + 1))}
      />
    </>
  );
}
