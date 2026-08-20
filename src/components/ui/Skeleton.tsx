'use client';

import React from 'react';

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

export function Skeleton({ className = "", style }: SkeletonProps) {
  return (
    <div className={`animate-pulse bg-slate-100/80 rounded-lg ${className}`} style={style}></div>
  );
}

export function HeaderSkeleton() {
  return (
    <header className="premium-header !mb-0 !pb-6 animate-pulse">
      <div className="header-content-root flex justify-between items-center w-full">
        <div className="space-y-3">
          <Skeleton className="w-64 h-10 rounded-xl" />
          <Skeleton className="w-48 h-4 rounded-lg opacity-40" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="w-32 h-11 rounded-xl opacity-60" />
          <Skeleton className="w-36 h-11 rounded-xl" />
        </div>
      </div>
    </header>
  );
}

export function MetricCardSkeleton() {
  return (
    <div className="card-premium p-5 !flex-row !items-center gap-4 animate-pulse">
      <div className="w-16 h-16 rounded-[20px] bg-slate-100 flex items-center justify-center shrink-0 border border-black/5 shadow-sm">
        <Skeleton className="w-7 h-7 rounded-lg" />
      </div>
      <div className="flex flex-col min-w-0 space-y-2 flex-1">
        <Skeleton className="w-20 h-2.5 rounded-lg opacity-40" />
        <div className="flex items-center gap-2">
          <Skeleton className="w-32 h-7 rounded-xl" />
          <Skeleton className="w-12 h-4 rounded-md opacity-30" />
        </div>
      </div>
    </div>
  );
}

export function TableAreaSkeleton() {
  return (
    <div className="card-premium overflow-hidden !p-0 animate-pulse h-full">
      <div className="p-5 border-b border-black/5 flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="w-32 h-2.5 rounded-lg opacity-40" />
          <Skeleton className="w-40 h-5 rounded-lg" />
        </div>
        <Skeleton className="w-28 h-9 rounded-full opacity-30" />
      </div>
      <div className="p-5 space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center justify-between py-2 border-b border-black/5 last:border-0">
            <Skeleton className="w-24 h-5 rounded-lg opacity-60" />
            <Skeleton className="w-32 h-4 rounded-lg opacity-40" />
            <Skeleton className="w-40 h-4 rounded-lg opacity-40 hidden md:block" />
            <Skeleton className="w-24 h-6 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChartSectionSkeleton() {
  return (
    <div className="card-premium p-6 flex flex-col justify-between h-full animate-pulse min-h-[360px]">
      <div className="flex justify-between items-start mb-6">
        <div className="space-y-3">
          <Skeleton className="w-40 h-3 rounded-lg opacity-40" />
          <div className="flex items-baseline gap-2">
            <Skeleton className="w-16 h-8 rounded-xl" />
            <Skeleton className="w-24 h-3 rounded-lg opacity-30" />
          </div>
        </div>
      </div>
      <div className="flex-1 mt-2 flex items-end gap-3 px-4">
        {[...Array(12)].map((_, i) => {
          const height = [45, 62, 38, 75, 50, 85, 40, 68, 55, 92, 48, 70][i % 12];
          return (
            <Skeleton
              key={i}
              className="flex-1 rounded-t-lg"
              style={{ height: `${height}%`, opacity: 0.1 + (i * 0.05) }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function FilterPanelSkeleton() {
  return (
    <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white border border-black/5 p-4 rounded-[24px] mb-6 animate-pulse">
      <div className="w-full md:w-[320px]">
        <Skeleton className="w-full h-12 rounded-2xl" />
      </div>
      <div className="flex items-center gap-3 w-full md:w-auto justify-end">
        <Skeleton className="w-full md:w-[180px] h-12 rounded-2xl opacity-60" />
      </div>
    </div>
  );
}
