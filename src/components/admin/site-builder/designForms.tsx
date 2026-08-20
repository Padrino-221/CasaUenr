"use client";

import { Trash } from "@phosphor-icons/react";
import { Field, TextInput, AddRemove } from "./contentForms";

interface NavChild { label: string; href: string }
interface NavGroup { label: string; href: string; children: NavChild[] }

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        value={/^#[0-9a-fA-F]{6}$/.test(value ?? "") ? value : "#1E67FC"}
        onChange={(e) => onChange(e.target.value)}
        className="w-10 h-10 rounded-[10px] border border-black/15 bg-white p-1 cursor-pointer shrink-0"
      />
      <div className="flex-1">
        <label className="block text-sm font-bold text-[#0F172A] mb-1">{label}</label>
        <TextInput value={value ?? ""} onChange={onChange} placeholder="#1E67FC" />
      </div>
    </div>
  );
}

export function BrandingForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  return (
    <div className="space-y-4">
      <Field label="Site name"><TextInput value={(value?.siteName as string) ?? ""} onChange={(v) => onUpdate({ siteName: v })} placeholder="CASA UENR" /></Field>
    </div>
  );
}

export function FontsForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  return (
    <div className="space-y-4">
      <Field label="Display font"><TextInput value={(value?.displayFont as string) ?? ""} onChange={(v) => onUpdate({ displayFont: v })} placeholder="Inter" /></Field>
      <Field label="Body font"><TextInput value={(value?.bodyFont as string) ?? ""} onChange={(v) => onUpdate({ bodyFont: v })} placeholder="Inter" /></Field>
      <p className="text-xs text-[#94A3B8]">Font names are used as the CSS font-family. Ensure the font is loaded (Google Fonts) for it to render.</p>
    </div>
  );
}

export function ColorsForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  return (
    <div className="space-y-3">
      <ColorField label="Primary" value={(value?.primary as string) ?? ""} onChange={(v) => onUpdate({ primary: v })} />
      <ColorField label="Primary dark" value={(value?.primaryDark as string) ?? ""} onChange={(v) => onUpdate({ primaryDark: v })} />
      <ColorField label="Primary light" value={(value?.primaryLight as string) ?? ""} onChange={(v) => onUpdate({ primaryLight: v })} />
      <ColorField label="Accent" value={(value?.accent as string) ?? ""} onChange={(v) => onUpdate({ accent: v })} />
      <ColorField label="Surface" value={(value?.surface as string) ?? ""} onChange={(v) => onUpdate({ surface: v })} />
      <ColorField label="Text" value={(value?.text as string) ?? ""} onChange={(v) => onUpdate({ text: v })} />
      <ColorField label="Text muted" value={(value?.textMuted as string) ?? ""} onChange={(v) => onUpdate({ textMuted: v })} />
    </div>
  );
}

export function StylesForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  return (
    <div className="space-y-4">
      <Field label="Corner radius (px)">
        <input
          type="number"
          min={0}
          max={48}
          className="w-full bg-white border border-black/15 rounded-[12px] px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E67FC]/30 focus:border-[#1E67FC]"
          value={(value?.cornerRadius as number) ?? 24}
          onChange={(e) => onUpdate({ cornerRadius: Number(e.target.value) || 0 })}
        />
      </Field>
    </div>
  );
}

export function FlowForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  const navGroups = (value?.navGroups as NavGroup[]) ?? [];
  const setGroups = (navGroups: unknown[]) => onUpdate({ navGroups });
  const setGroupAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...navGroups];
    next[i] = { ...(next[i] || {}), ...patch };
    setGroups(next);
  };
  const setChildAt = (gi: number, ci: number, patch: Record<string, unknown>) => {
    const next = [...navGroups];
    const children = [...(next[gi]?.children ?? [])];
    children[ci] = { ...(children[ci] || {}), ...patch };
    next[gi] = { ...(next[gi] || {}), children };
    setGroups(next);
  };
  return (
    <div className="space-y-4">
      <p className="text-sm text-[#475569]">Navigation links shown in the site header.</p>
      <AddRemove
        count={navGroups.length}
        addLabel="Add nav item"
        itemLabel="Nav"
        getTitle={(i) => navGroups[i]?.label ?? ""}
        onAdd={() => setGroups([...navGroups, { label: "", href: "/", children: [] }])}
        onRemove={(i) => setGroups(navGroups.filter((_: unknown, idx: number) => idx !== i))}
      >
        {(i) => {
          const group = navGroups[i] ?? ({} as NavGroup);
          const children = group.children ?? [];
          return (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <Field label="Label"><TextInput value={group.label ?? ""} onChange={(v) => setGroupAt(i, { label: v })} /></Field>
                <Field label="Href"><TextInput value={group.href ?? ""} onChange={(v) => setGroupAt(i, { href: v })} /></Field>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-[#0F172A]">Dropdown children</label>
                {children.map((c, ci) => (
                  <div key={ci} className="flex gap-2 items-start">
                    <TextInput value={c.label ?? ""} onChange={(v) => setChildAt(i, ci, { label: v })} placeholder="Label" />
                    <TextInput value={c.href ?? ""} onChange={(v) => setChildAt(i, ci, { href: v })} placeholder="/about" />
                    <button type="button" onClick={() => setGroupAt(i, { children: children.filter((_: unknown, idx: number) => idx !== ci) })} className="mt-1 shrink-0 p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors" title="Remove">
                      <Trash size={16} />
                    </button>
                  </div>
                ))}
                <button type="button" onClick={() => setGroupAt(i, { children: [...children, { label: "", href: "/" }] })} className="self-start px-3 py-1.5 bg-[#1E67FC]/5 hover:bg-[#1E67FC]/10 text-[#1E67FC] rounded-[10px] text-xs font-bold transition-colors">
                  Add child
                </button>
              </div>
            </div>
          );
        }}
      </AddRemove>
    </div>
  );
}
