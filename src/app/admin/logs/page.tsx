import React from 'react';
import { ShieldCheck } from '@phosphor-icons/react/dist/ssr';
import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import ServerPagination from "@/components/ui/ServerPagination";

export const metadata = { title: "Audit Logs" };

const ACTION_LABELS: Record<string, string> = {
  LOGIN: 'Login',
  LOGOUT: 'Logout',
  PASSWORD_CHANGE: 'Password Change',
  PROFILE_UPDATE: 'Profile Updated',
  ARTICLE_CREATE: 'Article Created',
  ARTICLE_UPDATE: 'Article Updated',
  ARTICLE_DELETE: 'Article Deleted',
  EVENT_CREATE: 'Event Created',
  EVENT_UPDATE: 'Event Updated',
  EVENT_DELETE: 'Event Deleted',
  SESSION_CREATE: 'Session Created',
  SESSION_UPDATE: 'Session Updated',
  MEDIA_CREATE: 'Image Added',
  MEDIA_DELETE: 'Image Deleted',
  MESSAGE_TOGGLE_READ: 'Message Status Changed',
  MESSAGE_DELETE: 'Message Deleted',
  LEADER_CREATE: 'Leader Added',
  LEADER_UPDATE: 'Leader Updated',
  LEADER_DELETE: 'Leader Removed',
  LINK_CREATE: 'Registration Link Created',
  LINK_REVOKE: 'Registration Link Revoked',
  SETTINGS_SAVE: 'Settings Saved',
  SITE_SECTION_SAVE: 'Site Section Saved',
  TRANSACTION_CREATE: 'Transaction Added',
  TRANSACTION_UPDATE: 'Transaction Updated',
  TRANSACTION_DELETE: 'Transaction Deleted',
  MEMBER_CREATE: 'Member Added',
  MEMBER_UPDATE: 'Member Updated',
  MEMBER_DELETE: 'Member Deleted',
  YEAR_CREATE: 'Academic Year Created',
  YEAR_UPDATE: 'Academic Year Updated',
  YEAR_DELETE: 'Academic Year Deleted',
  SEMESTER_CREATE: 'Semester Created',
  SEMESTER_UPDATE: 'Semester Updated',
  SEMESTER_DELETE: 'Semester Deleted',
  SEMESTER_TOGGLE: 'Semester Status Changed',
};

const ROLE_LABELS: Record<string, string> = {
  REGIONAL_ADMIN: 'Regional Admin',
  LOCAL_ADMIN: 'Local Admin',
  CONTENT_MANAGER: 'Content Manager',
};

const ACTION_COLORS: Record<string, string> = {
  LOGIN: 'bg-emerald-50 text-emerald-600',
  PASSWORD_CHANGE: 'bg-amber-50 text-amber-600',
  ARTICLE_DELETE: 'bg-red-50 text-red-600',
  EVENT_DELETE: 'bg-red-50 text-red-600',
  MEDIA_DELETE: 'bg-red-50 text-red-600',
  MESSAGE_DELETE: 'bg-red-50 text-red-600',
  LEADER_DELETE: 'bg-red-50 text-red-600',
  TRANSACTION_DELETE: 'bg-red-50 text-red-600',
  MEMBER_DELETE: 'bg-red-50 text-red-600',
  YEAR_DELETE: 'bg-red-50 text-red-600',
  SEMESTER_DELETE: 'bg-red-50 text-red-600',
};

const PER_PAGE = 10;

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireRoles(["REGIONAL_ADMIN"]);
  const regionId = user.regionId ?? "none";
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const where = { user: { regionId } };

  const [logs, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      include: {
        user: { select: { name: true, email: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
    db.auditLog.count({ where }),
  ]);

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="space-y-8 w-full max-w-[1400px] mx-auto stagger-fade-in">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#1E67FC] block mb-2">Dashboard</span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">Audit Logs</h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">Activity recorded across your region</p>
          </div>
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#1E67FC]/10 text-[#1E67FC] flex items-center justify-center shrink-0">
            <ShieldCheck size={26} weight="duotone" />
          </div>
        </div>
      </header>

      <div className="card-premium !p-0">
        <div className="overflow-x-auto">
          <table className="ds-table w-full border-collapse">
            <thead>
              <tr>
                <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">When</th>
                <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Admin</th>
                <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Role</th>
                <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Action</th>
                <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Entity</th>
                <th className="bg-slate-50/50 p-6 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-black/5">Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.length > 0 ? (
                logs.map((log) => (
                  <tr key={log.id} className="border-b border-black/5 last:border-0 hover:bg-slate-50/40 transition-colors">
                    <td className="p-6 whitespace-nowrap">
                      <span className="text-xs font-extrabold text-[#0F172A]">
                        {new Date(log.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="block text-[11px] font-semibold text-slate-400 mt-0.5">
                        {new Date(log.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td className="p-6">
                      <span className="text-xs font-bold text-[#0F172A] block">{log.user.name || 'Unknown Admin'}</span>
                      <span className="text-[11px] font-semibold text-slate-400">{log.user.email}</span>
                    </td>
                    <td className="p-6">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-1 rounded bg-slate-100 text-slate-600">
                        {ROLE_LABELS[log.user.role] ?? log.user.role}
                      </span>
                    </td>
                    <td className="p-6">
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded ${ACTION_COLORS[log.action] ?? 'bg-[#1E67FC]/5 text-[#1E67FC]'}`}>
                        {ACTION_LABELS[log.action] ?? log.action.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-6">
                      <span className="text-xs font-black text-[#475569] uppercase tracking-widest">{log.entity}</span>
                    </td>
                    <td className="p-6">
                      <span className="text-xs font-semibold text-slate-500 block max-w-[260px] break-words">{log.metadata || '—'}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <ShieldCheck size={32} weight="duotone" className="text-[#94A3B8] mx-auto mb-3" />
                    <p className="text-xs font-bold text-[#94A3B8]">No audit logs recorded in your region yet</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ServerPagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={total}
        perPage={PER_PAGE}
        itemLabel="logs"
      />
    </div>
  );
}