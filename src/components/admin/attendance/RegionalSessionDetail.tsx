'use client';

import React from 'react';
import Link from 'next/link';
import {
  CaretLeft,
  CalendarBlank,
  Users,
  GenderMale,
  GenderFemale,
  BookOpen,
  WarningCircle,
  ChatCenteredText,
  Smiley,
  MicrophoneStage,
  Buildings,
  Article,
} from '@phosphor-icons/react';

interface Session {
  id: string;
  title: string | null;
  category: string | null;
  date: string | Date;
  venue: string | null;
  totalAttendance: number | null;
  totalMales: number | null;
  totalFemales: number | null;
  speaker: string | null;
  topic: string | null;
  challenges: string | null;
  attitudeOfExecutives: string | null;
  remarks: string | null;
  church?: { name: string } | null;
}

export default function RegionalSessionDetail({ session }: { session: Session }) {
  return (
    <>
      {/* Back Link */}
      <div>
        <Link
          href="/admin/regional/attendance"
          className="flex items-center gap-2.5 text-slate-400 hover:text-[#1E67FC] font-black uppercase tracking-widest text-[10px] transition-colors mb-6 group w-fit"
        >
          <div className="w-8 h-8 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center group-hover:bg-[#EBF2FF] group-hover:text-[#1E67FC] transition-colors border border-black/5 shadow-sm">
            <CaretLeft size={16} weight="bold" />
          </div>
          Return to List
        </Link>

        {/* Header */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2 text-[#1E67FC] font-black text-[10px] uppercase tracking-widest">
              <Buildings size={14} weight="bold" />
              <span>{session.church?.name || 'Local Church'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none mb-3">
              {session.title || 'Attendance Session'}
            </h1>
            <div className="flex flex-wrap gap-2.5">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#EBF2FF] text-[#1E67FC] rounded-xl border border-[#1E67FC]/10 text-[10px] font-black uppercase tracking-widest">
                <CalendarBlank size={14} weight="bold" />
                <span>{new Date(session.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-slate-500 rounded-xl border border-black/5 text-[10px] font-black uppercase tracking-widest">
                <Article size={14} weight="bold" />
                <span>{session.category || 'General'}</span>
              </div>
            </div>
          </div>
        </header>
      </div>

      {/* Attendance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-premium p-5 !flex-row !items-center gap-4 hover:border-[#1E67FC]/30 transition-all duration-300">
          <div className="w-16 h-16 rounded-[20px] bg-[#1E67FC] text-white flex items-center justify-center shrink-0 ring-6 ring-[#1E67FC]/15 shadow-lg shadow-[#1E67FC]/20">
            <Users size={26} weight="bold" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">attendance headcount</span>
            <h3 className="text-xl md:text-2xl font-black text-[#0F172A] tracking-tight leading-none mt-1">
              {session.totalAttendance !== null && session.totalAttendance !== undefined ? session.totalAttendance.toLocaleString() : 'N/A'}
            </h3>
          </div>
        </div>

        <div className="card-premium p-5 !flex-row !items-center gap-4 hover:border-blue-500/30 transition-all duration-300">
          <div className="w-16 h-16 rounded-[20px] bg-blue-500 text-white flex items-center justify-center shrink-0 ring-6 ring-blue-500/15 shadow-lg shadow-blue-500/20">
            <GenderMale size={26} weight="bold" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">male attendees</span>
            <h3 className="text-xl md:text-2xl font-black text-[#0F172A] tracking-tight leading-none mt-1">
              {session.totalMales !== null && session.totalMales !== undefined ? session.totalMales.toLocaleString() : 'N/A'}
            </h3>
          </div>
        </div>

        <div className="card-premium p-5 !flex-row !items-center gap-4 hover:border-pink-500/30 transition-all duration-300">
          <div className="w-16 h-16 rounded-[20px] bg-pink-500 text-white flex items-center justify-center shrink-0 ring-6 ring-pink-500/15 shadow-lg shadow-pink-500/20">
            <GenderFemale size={26} weight="bold" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] block">female attendees</span>
            <h3 className="text-xl md:text-2xl font-black text-[#0F172A] tracking-tight leading-none mt-1">
              {session.totalFemales !== null && session.totalFemales !== undefined ? session.totalFemales.toLocaleString() : 'N/A'}
            </h3>
          </div>
        </div>
      </div>

      {/* Service Proceedings */}
      <div className="bg-white border border-black/5 rounded-[32px] p-8 shadow-premium space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <BookOpen size={16} weight="bold" />
          </div>
          <h3 className="text-base font-bold text-[#0F172A]">Service Proceedings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl bg-slate-50 border border-black/5">
            <span className="text-xs font-black uppercase tracking-widest text-slate-400 block mb-1">Speaker Name</span>
            <div className="flex items-center gap-2 mt-1">
              <MicrophoneStage size={18} className="text-[#1E67FC]" weight="duotone" />
              <span className="font-extrabold text-sm text-[#0F172A]">{session.speaker || 'No Speaker Registered'}</span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-black/5">
            <span className="text-xs font-black uppercase tracking-widest text-slate-400 block mb-1">Sermon / Topic</span>
            <div className="flex items-center gap-2 mt-1">
              <BookOpen size={18} className="text-[#1E67FC]" weight="duotone" />
              <span className="font-extrabold text-sm text-[#0F172A]">{session.topic || 'No Topic Registered'}</span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-black/5">
            <span className="text-xs font-black uppercase tracking-widest text-slate-400 block mb-1">Attitude of Executives</span>
            <div className="flex items-center gap-2 mt-1">
              <Smiley size={18} className="text-[#1E67FC]" weight="duotone" />
              <span className="font-extrabold text-sm text-[#0F172A]">{session.attitudeOfExecutives || 'Excellent'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Challenges & Remarks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-black/5 rounded-[32px] p-8 shadow-premium space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center">
              <WarningCircle size={16} weight="bold" />
            </div>
            <h3 className="text-base font-bold text-[#0F172A]">Challenges Encountered</h3>
          </div>
          <p className="text-slate-600 text-sm font-semibold leading-relaxed min-h-[80px]">
            {session.challenges || 'No specific challenges reported.'}
          </p>
        </div>

        <div className="bg-white border border-black/5 rounded-[32px] p-8 shadow-premium space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-[#1E67FC]/10 text-[#1E67FC] flex items-center justify-center">
              <ChatCenteredText size={16} weight="bold" />
            </div>
            <h3 className="text-base font-bold text-[#0F172A]">Remarks</h3>
          </div>
          <p className="text-slate-600 text-sm font-semibold leading-relaxed min-h-[80px]">
            {session.remarks || 'No general remarks cataloged for this session.'}
          </p>
        </div>
      </div>
    </>
  );
}
