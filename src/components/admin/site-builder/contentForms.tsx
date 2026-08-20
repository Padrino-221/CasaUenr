"use client";

import { useState } from "react";
import { CaretDown, CaretRight, Trash, SpinnerGap } from "@phosphor-icons/react";
import { cldImageUrl } from "@/lib/cloudinary-client";
import IconPicker from "./IconPicker";

/* ---------- Item types ---------- */

interface Pillar { icon: string; title: string; body: string }
interface Leader { role: string; name: string; photo: string; profile: string }
interface Social { label: string; href: string }
interface QuickAccess { label: string; value: string; sub: string }
interface HomeCta { label: string; sub: string; href: string; color: string }
interface FeatureGridItem { label: string; desc: string; color: string }
interface VisitingCta { title: string; description: string; ctaLabel: string; ctaHref: string }
interface WeeklyGathering { name: string; time: string; venue: string }
interface EventItem { title: string; date: string; time: string; venue: string; category: string; description: string; image: string }
interface Ministry { icon: string; title: string; body: string; activities: string; leader: string; assistantLeader: string; contact: string; image1: string; image2: string }
interface Cause { title: string; body: string }
interface MoMoStep { title: string; body: string }
interface MoMoAccount { provider: string; number: string; name: string }
interface FooterServiceTime { name: string; detail: string }

function getPillar(arr: unknown[], i: number): Pillar { return (arr[i] ?? {}) as Pillar; }
function getLeader(arr: unknown[], i: number): Leader { return (arr[i] ?? {}) as Leader; }
function getSocial(arr: unknown[], i: number): Social { return (arr[i] ?? {}) as Social; }
function getQuickAccess(arr: unknown[], i: number): QuickAccess { return (arr[i] ?? {}) as QuickAccess; }
function getHomeCta(arr: unknown[], i: number): HomeCta { return (arr[i] ?? {}) as HomeCta; }
function getFeatureGridItem(arr: unknown[], i: number): FeatureGridItem { return (arr[i] ?? {}) as FeatureGridItem; }
function getWeeklyGathering(arr: unknown[], i: number): WeeklyGathering { return (arr[i] ?? {}) as WeeklyGathering; }
function getEventItem(arr: unknown[], i: number): EventItem { return (arr[i] ?? {}) as EventItem; }
function getMinistry(arr: unknown[], i: number): Ministry { return (arr[i] ?? {}) as Ministry; }
function getCause(arr: unknown[], i: number): Cause { return (arr[i] ?? {}) as Cause; }
function getMoMoStep(arr: unknown[], i: number): MoMoStep { return (arr[i] ?? {}) as MoMoStep; }
function getMoMoAccount(arr: unknown[], i: number): MoMoAccount { return (arr[i] ?? {}) as MoMoAccount; }
function getFooterServiceTime(arr: unknown[], i: number): FooterServiceTime { return (arr[i] ?? {}) as FooterServiceTime; }


/* ---------- Generic field helpers ---------- */

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-bold text-[#0F172A]">{label}</label>
      {children}
    </div>
  );
}

function CloudinaryImageField({ value, onChange, folder, alt }: { value: string; onChange: (v: string) => void; folder: string; alt?: string }) {
  const [uploading, setUploading] = useState(false);
  return (
    <div className="flex flex-col gap-3 items-start">
      {value && (
        <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-black/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cldImageUrl(value, 200)} alt={alt || ""} className="w-full h-full object-cover" />
          <button type="button" onClick={() => onChange("")} className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 text-white hover:bg-red-500 transition-colors">
            <Trash size={14} />
          </button>
        </div>
      )}
      <label className="inline-flex items-center gap-2 bg-[#1E67FC]/5 hover:bg-[#1E67FC]/10 text-[#1E67FC] rounded-[12px] text-sm font-bold px-4 py-2.5 cursor-pointer transition-colors w-fit">
        {uploading ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
        <span>{uploading ? "Uploading…" : value ? "Replace Image" : "Upload Image"}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          disabled={uploading}
          onChange={async (ev) => {
            const file = ev.target.files?.[0];
            if (!file) return;
            setUploading(true);
            try {
              const signRes = await fetch("/api/cloudinary/sign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ folder }) });
              if (!signRes.ok) return;
              const { signature, timestamp, folder: f, cloudName, apiKey } = await signRes.json();
              const fd = new FormData();
              fd.append("file", file);
              fd.append("api_key", apiKey);
              fd.append("timestamp", String(timestamp));
              fd.append("signature", signature);
              fd.append("folder", f);
              fd.append("resource_type", "image");
              const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: fd });
              if (!uploadRes.ok) return;
              const uploaded = await uploadRes.json();
              onChange(uploaded.public_id);
            } finally {
              setUploading(false);
              ev.target.value = "";
            }
          }}
        />
      </label>
    </div>
  );
}

const inputCls = "w-full bg-white border border-black/15 rounded-[12px] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1E67FC]/30 focus:border-[#1E67FC] transition-all font-semibold";

export function TextInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <input className={inputCls} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

export function AreaInput({ value, onChange, rows = 3, placeholder }: { value: string; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
  return <textarea className={`${inputCls} resize-y`} rows={rows} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

export function AddRemove({
  count, onAdd, onRemove, addLabel, itemLabel, getTitle, children,
}: {
  count: number; onAdd: () => void; onRemove: (i: number) => void;
  addLabel?: string; itemLabel?: string; getTitle?: (i: number) => string;
  children: (i: number) => React.ReactNode;
}) {
  const [rawOpen, setRawOpen] = useState<number | null>(0);
  const open = rawOpen !== null && rawOpen >= count ? (count > 0 ? count - 1 : null) : rawOpen;

  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => {
        const isOpen = open === i;
        const title = getTitle ? getTitle(i) : "";
        return (
          <div key={i} className="rounded-[14px] bg-black/[0.03] border border-black/10 overflow-hidden">
            <div className="flex items-center gap-1 pl-3 pr-2 py-2">
              <button type="button" onClick={() => setRawOpen(isOpen ? null : i)} className="flex items-center gap-2 min-w-0 flex-1 text-left py-1">
                {isOpen ? <CaretDown size={14} weight="bold" className="text-[#475569] shrink-0" /> : <CaretRight size={14} weight="bold" className="text-[#475569] shrink-0" />}
                <span className="text-sm font-bold text-[#0F172A] truncate">
                  {itemLabel ? `${itemLabel} ${i + 1}` : `Item ${i + 1}`}
                  {title ? <span className="font-semibold text-[#475569]"> {" · "}{title}</span> : null}
                </span>
              </button>
              <button type="button" onClick={() => onRemove(i)} className="shrink-0 p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors" title="Remove">
                <Trash size={16} />
              </button>
            </div>
            {isOpen && (
              <div className="px-4 pb-4 pt-3 space-y-3 border-t border-black/10">
                {children(i)}
              </div>
            )}
          </div>
        );
      })}
      <button type="button" onClick={() => { onAdd(); setRawOpen(count); }} className="px-4 py-2 bg-[#1E67FC]/5 hover:bg-[#1E67FC]/10 text-[#1E67FC] rounded-[12px] text-sm font-bold transition-colors">
        {addLabel ?? "Add item"}
      </button>
    </div>
  );
}

/* ---------- Section forms ---------- */

export function SectionForm({ section, value, onUpdate }: { section: string; value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  switch (section) {
    case "hero": return <HeroForm value={value} onUpdate={onUpdate} />;
    case "home": return <HomeForm value={value} onUpdate={onUpdate} />;
    case "pillars": return <PillarsForm value={value} onUpdate={onUpdate} />;
    case "about": return <AboutForm value={value} onUpdate={onUpdate} />;
    case "ministries": return <MinistriesForm value={value} onUpdate={onUpdate} />;
    case "leadership": return <LeadershipForm value={value} onUpdate={onUpdate} />;
    case "events": return <EventsForm value={value} onUpdate={onUpdate} />;
    case "gallery": return <GalleryForm value={value} onUpdate={onUpdate} />;
    case "contact": return <ContactForm value={value} onUpdate={onUpdate} />;
    case "give": return <GiveForm value={value} onUpdate={onUpdate} />;
    case "footer": return <FooterForm value={value} onUpdate={onUpdate} />;
    default: return <p className="text-sm text-[#94A3B8]">Unknown section.</p>;
  }
}

function HeroForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  const kicker = (value?.kicker as string) ?? "";
  const title = (value?.title as string[]) ?? ["", ""];
  const description = (value?.description as string) ?? "";
  const cta = (value?.cta as { label: string; href: string }) ?? { label: "", href: "" };
  const ctaSecondary = (value?.ctaSecondary as { label: string; href: string }) ?? { label: "", href: "" };
  const image = (value?.image as string) ?? "";
  const bentoImage1 = (value?.bentoImage1 as string) ?? "";
  const bentoImage2 = (value?.bentoImage2 as string) ?? "";

  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const setField = (patch: Record<string, unknown>) => onUpdate({ ...value, ...patch });

  const handleUpload = async (file: File, folder: string, field: string) => {
    setUploadingField(field);
    try {
      const signRes = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder }),
      });
      if (!signRes.ok) return;
      const { signature, timestamp, folder: f, cloudName, apiKey } = await signRes.json();
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);
      formData.append("folder", f);
      formData.append("resource_type", "image");
      const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: formData,
      });
      if (!uploadRes.ok) return;
      const uploaded = await uploadRes.json();
      setField({ [field]: uploaded.public_id });
    } finally {
      setUploadingField(null);
    }
  };

  const renderUpload = (label: string, val: string, field: string, folder: string) => {
    const isUploading = uploadingField === field;
    return (
      <Field label={label}>
        <div className="flex flex-col gap-3">
          {val && (
            <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-black/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cldImageUrl(val, 200)} alt={`${label} preview`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setField({ [field]: "" })}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 text-white hover:bg-red-500 transition-colors"
                title="Remove image"
              >
                <Trash size={14} />
              </button>
            </div>
          )}
          <label className="inline-flex items-center gap-2 bg-[#1E67FC]/5 hover:bg-[#1E67FC]/10 text-[#1E67FC] rounded-[12px] text-sm font-bold px-4 py-2.5 cursor-pointer transition-colors w-fit">
            {isUploading ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
            <span>{isUploading ? "Uploading…" : val ? "Replace Image" : "Upload Image"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              disabled={isUploading}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                await handleUpload(file, folder, field);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </Field>
    );
  };

  return (
    <div className="space-y-4">
      <Field label="Kicker"><TextInput value={kicker} onChange={(v) => setField({ kicker: v })} placeholder="CASA UENR" /></Field>
      <Field label="Title (first line)"><TextInput value={title[0] ?? ""} onChange={(v) => setField({ title: [v, title[1] ?? ""] })} placeholder="Christ Apostolic" /></Field>
      <Field label="Title second line (accent)"><TextInput value={title[1] ?? ""} onChange={(v) => setField({ title: [title[0] ?? "", v] })} placeholder="Students Association" /></Field>
      <Field label="Description"><AreaInput value={description} onChange={(v) => setField({ description: v })} rows={2} /></Field>
      <Field label="CTA label"><TextInput value={cta.label} onChange={(v) => setField({ cta: { ...cta, label: v } })} placeholder="Join Us" /></Field>
      <Field label="CTA href"><TextInput value={cta.href} onChange={(v) => setField({ cta: { ...cta, href: v } })} placeholder="/about" /></Field>
      <Field label="Secondary CTA label"><TextInput value={ctaSecondary.label} onChange={(v) => setField({ ctaSecondary: { ...ctaSecondary, label: v } })} placeholder="Our Programs" /></Field>
      <Field label="Secondary CTA href"><TextInput value={ctaSecondary.href} onChange={(v) => setField({ ctaSecondary: { ...ctaSecondary, href: v } })} placeholder="/events" /></Field>
      {renderUpload("Hero image", image, "image", "hero")}
      {renderUpload("Bento image 1 (bottom-left)", bentoImage1, "bentoImage1", "hero")}
      {renderUpload("Bento image 2 (bottom-right)", bentoImage2, "bentoImage2", "hero")}
    </div>
  );
}

function HomeForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  const quickAccess = (value?.quickAccess as QuickAccess[]) ?? [];
  const setQuickAccess = (items: unknown[]) => onUpdate({ quickAccess: items });
  const setQaAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...quickAccess];
    next[i] = { ...(next[i] || {}), ...patch };
    setQuickAccess(next);
  };

  const ctas = (value?.ctas as HomeCta[]) ?? [];
  const setCtas = (items: unknown[]) => onUpdate({ ctas: items });
  const setCtaAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...ctas];
    next[i] = { ...(next[i] || {}), ...patch };
    setCtas(next);
  };

  const featureGrid = (value?.featureGrid as FeatureGridItem[]) ?? [];
  const setFeatureGrid = (items: unknown[]) => onUpdate({ featureGrid: items });
  const setFgAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...featureGrid];
    next[i] = { ...(next[i] || {}), ...patch };
    setFeatureGrid(next);
  };

  const visitingCta = (value?.visitingCta as VisitingCta) ?? { title: "", description: "", ctaLabel: "", ctaHref: "" };

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">Quick Access Bar</h4>
        <AddRemove
          count={quickAccess.length}
          addLabel="Add item"
          itemLabel="Card"
          getTitle={(i) => getQuickAccess(quickAccess, i).label}
          onAdd={() => setQuickAccess([...quickAccess, { label: "", value: "", sub: "" }])}
          onRemove={(i) => setQuickAccess(quickAccess.filter((_: unknown, idx: number) => idx !== i))}
        >
          {(i) => {
            const q = getQuickAccess(quickAccess, i);
            return (
              <>
                <Field label="Label"><TextInput value={q.label} onChange={(v) => setQaAt(i, { label: v })} placeholder="Venue" /></Field>
                <Field label="Value"><TextInput value={q.value} onChange={(v) => setQaAt(i, { value: v })} placeholder="Sunyani Campus, UENR" /></Field>
                <Field label="Subtitle"><TextInput value={q.sub} onChange={(v) => setQaAt(i, { sub: v })} placeholder="Exact location & directions" /></Field>
              </>
            );
          }}
        </AddRemove>
      </div>

      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">Action CTAs</h4>
        <AddRemove
          count={ctas.length}
          addLabel="Add CTA"
          itemLabel="CTA"
          getTitle={(i) => getHomeCta(ctas, i).label}
          onAdd={() => setCtas([...ctas, { label: "", sub: "", href: "/", color: "primary" }])}
          onRemove={(i) => setCtas(ctas.filter((_: unknown, idx: number) => idx !== i))}
        >
          {(i) => {
            const c = getHomeCta(ctas, i);
            return (
              <>
                <Field label="Label"><TextInput value={c.label} onChange={(v) => setCtaAt(i, { label: v })} placeholder="Join a Ministry" /></Field>
                <Field label="Subtitle"><TextInput value={c.sub} onChange={(v) => setCtaAt(i, { sub: v })} placeholder="Find your place to serve" /></Field>
                <Field label="Link"><TextInput value={c.href} onChange={(v) => setCtaAt(i, { href: v })} placeholder="/ministries" /></Field>
                <Field label="Color"><TextInput value={c.color} onChange={(v) => setCtaAt(i, { color: v })} placeholder="primary / purple / orange" /></Field>
              </>
            );
          }}
        </AddRemove>
      </div>

      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">Feature Grid (About summary)</h4>
        <AddRemove
          count={featureGrid.length}
          addLabel="Add feature"
          itemLabel="Feature"
          getTitle={(i) => getFeatureGridItem(featureGrid, i).label}
          onAdd={() => setFeatureGrid([...featureGrid, { label: "", desc: "", color: "blue" }])}
          onRemove={(i) => setFeatureGrid(featureGrid.filter((_: unknown, idx: number) => idx !== i))}
        >
          {(i) => {
            const f = getFeatureGridItem(featureGrid, i);
            return (
              <>
                <Field label="Label"><TextInput value={f.label} onChange={(v) => setFgAt(i, { label: v })} placeholder="Spirit-Led Fellowship" /></Field>
                <Field label="Description"><AreaInput value={f.desc} onChange={(v) => setFgAt(i, { desc: v })} rows={2} /></Field>
                <Field label="Color"><TextInput value={f.color} onChange={(v) => setFgAt(i, { color: v })} placeholder="blue / purple / orange / green" /></Field>
              </>
            );
          }}
        </AddRemove>
      </div>

      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">Visiting CTA</h4>
        <div className="space-y-3">
          <Field label="Title"><TextInput value={visitingCta.title} onChange={(v) => onUpdate({ visitingCta: { ...visitingCta, title: v } })} placeholder="Visiting for the first time?" /></Field>
          <Field label="Description"><AreaInput value={visitingCta.description} onChange={(v) => onUpdate({ visitingCta: { ...visitingCta, description: v } })} rows={2} /></Field>
          <Field label="Button label"><TextInput value={visitingCta.ctaLabel} onChange={(v) => onUpdate({ visitingCta: { ...visitingCta, ctaLabel: v } })} placeholder="I'm New Here" /></Field>
          <Field label="Button link"><TextInput value={visitingCta.ctaHref} onChange={(v) => onUpdate({ visitingCta: { ...visitingCta, ctaHref: v } })} placeholder="/contact" /></Field>
        </div>
      </div>
    </div>
  );
}

function PillarsForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  const items = (value?.items as Pillar[]) ?? [];
  const setItems = (items: unknown[]) => onUpdate({ items });
  const setAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...items];
    next[i] = { ...(next[i] || {}), ...patch };
    setItems(next);
  };
  return (
    <div className="space-y-4">
      <Field label="Section kicker"><TextInput value={(value?.kicker as string) ?? ""} onChange={(v) => onUpdate({ kicker: v })} placeholder="What we stand for" /></Field>
      <Field label="Section title"><TextInput value={(value?.title as string) ?? ""} onChange={(v) => onUpdate({ title: v })} placeholder="Core Impact Pillars" /></Field>
      <AddRemove
        count={items.length}
        addLabel="Add pillar"
        itemLabel="Pillar"
        getTitle={(i) => getPillar(items, i).title}
        onAdd={() => setItems([...items, { icon: "", title: "", body: "" }])}
        onRemove={(i) => setItems(items.filter((_: unknown, idx: number) => idx !== i))}
      >
        {(i) => {
          const p = getPillar(items, i);
          return (
            <>
              <Field label="Icon"><IconPicker value={p.icon} onChange={(v) => setAt(i, { icon: v })} /></Field>
              <Field label="Title"><TextInput value={p.title} onChange={(v) => setAt(i, { title: v })} placeholder="Discipleship" /></Field>
              <Field label="Body"><AreaInput value={p.body} onChange={(v) => setAt(i, { body: v })} rows={2} /></Field>
            </>
          );
        }}
      </AddRemove>
    </div>
  );
}

function AboutForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  const featureGrid = (value?.featureGrid as FeatureGridItem[]) ?? [];
  const setFeatureGrid = (items: unknown[]) => onUpdate({ featureGrid: items });
  const setFgAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...featureGrid];
    next[i] = { ...(next[i] || {}), ...patch };
    setFeatureGrid(next);
  };

  return (
    <div className="space-y-4">
      <Field label="Kicker"><TextInput value={(value?.kicker as string) ?? ""} onChange={(v) => onUpdate({ kicker: v })} placeholder="About Us" /></Field>
      <Field label="Title"><TextInput value={(value?.title as string) ?? ""} onChange={(v) => onUpdate({ title: v })} placeholder="Who We Are" /></Field>
      <Field label="Description"><AreaInput value={(value?.description as string) ?? ""} onChange={(v) => onUpdate({ description: v })} rows={3} /></Field>
      <Field label="Vision"><AreaInput value={(value?.vision as string) ?? ""} onChange={(v) => onUpdate({ vision: v })} rows={2} /></Field>
      <Field label="Mission"><AreaInput value={(value?.mission as string) ?? ""} onChange={(v) => onUpdate({ mission: v })} rows={2} /></Field>
      <Field label="Statement of Faith"><AreaInput value={(value?.statementOfFaith as string) ?? ""} onChange={(v) => onUpdate({ statementOfFaith: v })} rows={3} /></Field>

      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">Feature Grid</h4>
        <AddRemove
          count={featureGrid.length}
          addLabel="Add feature"
          itemLabel="Feature"
          getTitle={(i) => getFeatureGridItem(featureGrid, i).label}
          onAdd={() => setFeatureGrid([...featureGrid, { label: "", desc: "", color: "blue" }])}
          onRemove={(i) => setFeatureGrid(featureGrid.filter((_: unknown, idx: number) => idx !== i))}
        >
          {(i) => {
            const f = getFeatureGridItem(featureGrid, i);
            return (
              <>
                <Field label="Label"><TextInput value={f.label} onChange={(v) => setFgAt(i, { label: v })} placeholder="Spirit-Led Fellowship" /></Field>
                <Field label="Description"><AreaInput value={f.desc} onChange={(v) => setFgAt(i, { desc: v })} rows={2} /></Field>
                <Field label="Color"><TextInput value={f.color} onChange={(v) => setFgAt(i, { color: v })} placeholder="blue / purple / orange / green" /></Field>
              </>
            );
          }}
        </AddRemove>
      </div>
    </div>
  );
}

function MinistriesForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  const items = (value?.items as Ministry[]) ?? [];
  const setItems = (items: unknown[]) => onUpdate({ items });
  const setAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...items];
    next[i] = { ...(next[i] || {}), ...patch };
    setItems(next);
  };
  return (
    <div className="space-y-4">
      <Field label="Section kicker"><TextInput value={(value?.kicker as string) ?? ""} onChange={(v) => onUpdate({ kicker: v })} placeholder="Get Involved" /></Field>
      <Field label="Section title"><TextInput value={(value?.title as string) ?? ""} onChange={(v) => onUpdate({ title: v })} placeholder="Ministry Units" /></Field>
      <Field label="Description"><AreaInput value={(value?.description as string) ?? ""} onChange={(v) => onUpdate({ description: v })} rows={2} /></Field>
      <AddRemove
        count={items.length}
        addLabel="Add ministry"
        itemLabel="Ministry"
        getTitle={(i) => getMinistry(items, i).title}
        onAdd={() => setItems([...items, { icon: "", title: "", body: "", activities: "", leader: "", assistantLeader: "", contact: "", image1: "", image2: "" }])}
        onRemove={(i) => setItems(items.filter((_: unknown, idx: number) => idx !== i))}
      >
        {(i) => {
          const m = getMinistry(items, i);
          return (
            <>
              <Field label="Icon"><IconPicker value={m.icon} onChange={(v) => setAt(i, { icon: v })} /></Field>
              <Field label="Title"><TextInput value={m.title} onChange={(v) => setAt(i, { title: v })} placeholder="Worship & Praise" /></Field>
              <Field label="Body"><AreaInput value={m.body} onChange={(v) => setAt(i, { body: v })} rows={2} /></Field>
              <Field label="Key Activities (comma-separated)"><TextInput value={m.activities} onChange={(v) => setAt(i, { activities: v })} placeholder="Campus evangelism, Street outreach" /></Field>
              <Field label="Main Leader"><TextInput value={m.leader} onChange={(v) => setAt(i, { leader: v })} placeholder="John Doe" /></Field>
              <Field label="Assistant Leader"><TextInput value={m.assistantLeader} onChange={(v) => setAt(i, { assistantLeader: v })} placeholder="Jane Smith" /></Field>
              <Field label="Contact to Join"><TextInput value={m.contact} onChange={(v) => setAt(i, { contact: v })} placeholder="024 123 4567" /></Field>
              <Field label="Image 1"><CloudinaryImageField value={m.image1} onChange={(v) => setAt(i, { image1: v })} folder="ministries" /></Field>
              <Field label="Image 2"><CloudinaryImageField value={m.image2} onChange={(v) => setAt(i, { image2: v })} folder="ministries" /></Field>
            </>
          );
        }}
      </AddRemove>
    </div>
  );
}

function LeadershipForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  const members = (value?.members as Leader[]) ?? [];
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const setMembers = (members: unknown[]) => onUpdate({ members });
  const setAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...members];
    next[i] = { ...(next[i] || {}), ...patch };
    setMembers(next);
  };
  return (
    <div className="space-y-4">
      <Field label="Kicker"><TextInput value={(value?.kicker as string) ?? ""} onChange={(v) => onUpdate({ kicker: v })} placeholder="Leadership" /></Field>
      <Field label="Title"><TextInput value={(value?.title as string) ?? ""} onChange={(v) => onUpdate({ title: v })} placeholder="Our Leaders" /></Field>
      <Field label="Description"><AreaInput value={(value?.description as string) ?? ""} onChange={(v) => onUpdate({ description: v })} rows={2} /></Field>
      <AddRemove
        count={members.length}
        addLabel="Add leader"
        itemLabel="Leader"
        getTitle={(i) => getLeader(members, i).name}
        onAdd={() => setMembers([...members, { role: "", name: "", photo: "", profile: "" }])}
        onRemove={(i) => setMembers(members.filter((_: unknown, idx: number) => idx !== i))}
      >
        {(i) => {
          const l = getLeader(members, i);
          return (
            <>
              <Field label="Role"><TextInput value={l.role} onChange={(v) => setAt(i, { role: v })} placeholder="President" /></Field>
              <Field label="Name"><TextInput value={l.name} onChange={(v) => setAt(i, { name: v })} placeholder="Full name" /></Field>
              <Field label="Profile"><AreaInput value={l.profile} onChange={(v) => setAt(i, { profile: v })} rows={2} /></Field>
              <Field label="Photo">
                <div className="flex flex-col gap-3">
                  {l.photo && (
                    <div className="relative w-24 h-24 rounded-2xl overflow-hidden border border-black/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={cldImageUrl(l.photo, 200)} alt={l.name || "Leader preview"} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setAt(i, { photo: "" })}
                        className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-black/50 text-white hover:bg-red-500 transition-colors"
                      >
                        <Trash size={12} />
                      </button>
                    </div>
                  )}
                  <label className="inline-flex items-center gap-2 bg-[#1E67FC]/5 hover:bg-[#1E67FC]/10 text-[#1E67FC] rounded-[12px] text-sm font-bold px-4 py-2.5 cursor-pointer transition-colors w-fit">
                    {uploadingIdx === i ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
                    <span>{uploadingIdx === i ? "Uploading…" : l.photo ? "Replace Photo" : "Upload Photo"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="sr-only"
                      disabled={uploadingIdx === i}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingIdx(i);
                        try {
                          const signRes = await fetch("/api/cloudinary/sign", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ folder: "leadership" }),
                          });
                          if (!signRes.ok) return;
                          const { signature, timestamp, folder, cloudName, apiKey } = await signRes.json();
                          const formData = new FormData();
                          formData.append("file", file);
                          formData.append("api_key", apiKey);
                          formData.append("timestamp", String(timestamp));
                          formData.append("signature", signature);
                          formData.append("folder", folder);
                          formData.append("resource_type", "image");
                          const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                            method: "POST",
                            body: formData,
                          });
                          if (!uploadRes.ok) return;
                          const uploaded = await uploadRes.json();
                          setAt(i, { photo: uploaded.public_id });
                          e.target.value = "";
                        } finally {
                          setUploadingIdx(null);
                        }
                      }}
                    />
                  </label>
                </div>
              </Field>
            </>
          );
        }}
      </AddRemove>
    </div>
  );
}

function EventsForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  const gatherings = (value?.weeklyGatherings as WeeklyGathering[]) ?? [];
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const setGatherings = (items: unknown[]) => onUpdate({ weeklyGatherings: items });
  const setGatheringAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...gatherings];
    next[i] = { ...(next[i] || {}), ...patch };
    setGatherings(next);
  };

  const events = (value?.items as EventItem[]) ?? [];
  const setEvents = (items: unknown[]) => onUpdate({ items });
  const setEventAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...events];
    next[i] = { ...(next[i] || {}), ...patch };
    setEvents(next);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Field label="Kicker"><TextInput value={(value?.kicker as string) ?? ""} onChange={(v) => onUpdate({ kicker: v })} placeholder="Events & Calendar" /></Field>
        <Field label="Title"><TextInput value={(value?.title as string) ?? ""} onChange={(v) => onUpdate({ title: v })} placeholder="What's Happening at CASA" /></Field>
        <Field label="Description"><AreaInput value={(value?.description as string) ?? ""} onChange={(v) => onUpdate({ description: v })} rows={2} /></Field>
      </div>

      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">Weekly Gatherings</h4>
        <AddRemove
          count={gatherings.length}
          addLabel="Add gathering"
          itemLabel="Gathering"
          getTitle={(i) => getWeeklyGathering(gatherings, i).name}
          onAdd={() => setGatherings([...gatherings, { name: "", time: "", venue: "" }])}
          onRemove={(i) => setGatherings(gatherings.filter((_: unknown, idx: number) => idx !== i))}
        >
          {(i) => {
            const g = getWeeklyGathering(gatherings, i);
            return (
              <>
                <Field label="Name"><TextInput value={g.name} onChange={(v) => setGatheringAt(i, { name: v })} placeholder="Sunday Main Service" /></Field>
                <Field label="Time"><TextInput value={g.time} onChange={(v) => setGatheringAt(i, { time: v })} placeholder="8:00 AM" /></Field>
                <Field label="Venue"><TextInput value={g.venue} onChange={(v) => setGatheringAt(i, { venue: v })} placeholder="Sunyani Campus, UENR" /></Field>
              </>
            );
          }}
        </AddRemove>
      </div>

      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">Upcoming Events</h4>
        <AddRemove
          count={events.length}
          addLabel="Add event"
          itemLabel="Event"
          getTitle={(i) => getEventItem(events, i).title}
          onAdd={() => setEvents([...events, { title: "", date: "", time: "", venue: "", category: "", description: "", image: "" }])}
          onRemove={(i) => setEvents(events.filter((_: unknown, idx: number) => idx !== i))}
        >
          {(i) => {
            const e = getEventItem(events, i);
            return (
              <>
                <Field label="Title"><TextInput value={e.title} onChange={(v) => setEventAt(i, { title: v })} placeholder="Sunday Main Joint Service" /></Field>
                <Field label="Date"><TextInput value={e.date} onChange={(v) => setEventAt(i, { date: v })} placeholder="2026-08-23 (YYYY-MM-DD)" /></Field>
                <Field label="Time"><TextInput value={e.time} onChange={(v) => setEventAt(i, { time: v })} placeholder="8:00 AM - 11:30 AM" /></Field>
                <Field label="Venue"><TextInput value={e.venue} onChange={(v) => setEventAt(i, { venue: v })} placeholder="Main Auditorium, Sunyani Campus" /></Field>
                <Field label="Category"><TextInput value={e.category} onChange={(v) => setEventAt(i, { category: v })} placeholder="Service" /></Field>
                <Field label="Description"><AreaInput value={e.description} onChange={(v) => setEventAt(i, { description: v })} rows={2} placeholder="Optional description" /></Field>
                <Field label="Image">
                  <div className="flex flex-col gap-3">
                    {e.image && (
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-black/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={cldImageUrl(e.image, 200)} alt={e.title || "Event preview"} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setEventAt(i, { image: "" })}
                          className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 text-white hover:bg-red-500 transition-colors"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    )}
                    <label className="inline-flex items-center gap-2 bg-[#1E67FC]/5 hover:bg-[#1E67FC]/10 text-[#1E67FC] rounded-[12px] text-sm font-bold px-4 py-2.5 cursor-pointer transition-colors w-fit">
                      {uploadingIdx === i ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
                      <span>{uploadingIdx === i ? "Uploading…" : e.image ? "Replace Image" : "Upload Image"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="sr-only"
                        disabled={uploadingIdx === i}
                        onChange={async (ev) => {
                          const file = ev.target.files?.[0];
                          if (!file) return;
                          setUploadingIdx(i);
                          try {
                            const signRes = await fetch("/api/cloudinary/sign", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ folder: "events" }),
                            });
                            if (!signRes.ok) return;
                            const { signature, timestamp, folder, cloudName, apiKey } = await signRes.json();
                            const formData = new FormData();
                            formData.append("file", file);
                            formData.append("api_key", apiKey);
                            formData.append("timestamp", String(timestamp));
                            formData.append("signature", signature);
                            formData.append("folder", folder);
                            formData.append("resource_type", "image");
                            const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                              method: "POST",
                              body: formData,
                            });
                            if (!uploadRes.ok) return;
                            const uploaded = await uploadRes.json();
                            setEventAt(i, { image: uploaded.public_id });
                            ev.target.value = "";
                          } finally {
                            setUploadingIdx(null);
                          }
                        }}
                      />
                    </label>
                  </div>
                </Field>
              </>
            );
          }}
        </AddRemove>
      </div>
    </div>
  );
}

function GalleryForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  return (
    <div className="space-y-4">
      <Field label="Kicker"><TextInput value={(value?.kicker as string) ?? ""} onChange={(v) => onUpdate({ kicker: v })} placeholder="Gallery" /></Field>
      <Field label="Title"><TextInput value={(value?.title as string) ?? ""} onChange={(v) => onUpdate({ title: v })} placeholder="Photo Gallery" /></Field>
      <Field label="Description"><AreaInput value={(value?.description as string) ?? ""} onChange={(v) => onUpdate({ description: v })} rows={2} /></Field>
      <p className="text-xs text-[#94A3B8]">Photos are managed through the admin Media Gallery. This section controls the hero text only.</p>
    </div>
  );
}

function ContactForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  return (
    <div className="space-y-4">
      <Field label="Kicker"><TextInput value={(value?.kicker as string) ?? ""} onChange={(v) => onUpdate({ kicker: v })} placeholder="Contact" /></Field>
      <Field label="Title"><TextInput value={(value?.title as string) ?? ""} onChange={(v) => onUpdate({ title: v })} placeholder="Get in Touch" /></Field>
      <Field label="Description"><AreaInput value={(value?.description as string) ?? ""} onChange={(v) => onUpdate({ description: v })} rows={2} /></Field>
      <Field label="Address"><TextInput value={(value?.address as string) ?? ""} onChange={(v) => onUpdate({ address: v })} placeholder="UENR, Sunyani" /></Field>
      <Field label="Phone"><TextInput value={(value?.phone as string) ?? ""} onChange={(v) => onUpdate({ phone: v })} placeholder="+233 XX XXX XXXX" /></Field>
      <Field label="Email"><TextInput value={(value?.email as string) ?? ""} onChange={(v) => onUpdate({ email: v })} placeholder="info@casa-uenr.org" /></Field>
    </div>
  );
}

function GiveForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  const causes = (value?.causes as Cause[]) ?? [];
  const setCauses = (items: unknown[]) => onUpdate({ causes: items });
  const setCauseAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...causes];
    next[i] = { ...(next[i] || {}), ...patch };
    setCauses(next);
  };

  const momoSteps = (value?.momoSteps as MoMoStep[]) ?? [];
  const setMomoSteps = (items: unknown[]) => onUpdate({ momoSteps: items });
  const setStepAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...momoSteps];
    next[i] = { ...(next[i] || {}), ...patch };
    setMomoSteps(next);
  };

  const momoAccounts = (value?.momoAccounts as MoMoAccount[]) ?? [];
  const setMomoAccounts = (items: unknown[]) => onUpdate({ momoAccounts: items });
  const setAccountAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...momoAccounts];
    next[i] = { ...(next[i] || {}), ...patch };
    setMomoAccounts(next);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Field label="Kicker"><TextInput value={(value?.kicker as string) ?? ""} onChange={(v) => onUpdate({ kicker: v })} placeholder="Give & Support" /></Field>
        <Field label="Title"><TextInput value={(value?.title as string) ?? ""} onChange={(v) => onUpdate({ title: v })} placeholder="Honoring God Through Giving" /></Field>
        <Field label="Description"><AreaInput value={(value?.description as string) ?? ""} onChange={(v) => onUpdate({ description: v })} rows={2} /></Field>
      </div>

      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">Causes</h4>
        <AddRemove
          count={causes.length}
          addLabel="Add cause"
          itemLabel="Cause"
          getTitle={(i) => getCause(causes, i).title}
          onAdd={() => setCauses([...causes, { title: "", body: "" }])}
          onRemove={(i) => setCauses(causes.filter((_: unknown, idx: number) => idx !== i))}
        >
          {(i) => {
            const c = getCause(causes, i);
            return (
              <>
                <Field label="Title"><TextInput value={c.title} onChange={(v) => setCauseAt(i, { title: v })} placeholder="Campus Evangelism" /></Field>
                <Field label="Body"><AreaInput value={c.body} onChange={(v) => setCauseAt(i, { body: v })} rows={2} /></Field>
              </>
            );
          }}
        </AddRemove>
      </div>

      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">MoMo Section</h4>
        <Field label="MoMo title"><TextInput value={(value?.momoTitle as string) ?? ""} onChange={(v) => onUpdate({ momoTitle: v })} placeholder="Pay Dues & Tithe" /></Field>
        <Field label="MoMo description"><AreaInput value={(value?.momoDescription as string) ?? ""} onChange={(v) => onUpdate({ momoDescription: v })} rows={2} /></Field>

        <div>
          <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">MoMo Accounts</h4>
          <AddRemove
            count={momoAccounts.length}
            addLabel="Add account"
            itemLabel="Account"
            getTitle={(i) => {
              const a = getMoMoAccount(momoAccounts, i);
              return a.name || a.number || `Account ${i + 1}`;
            }}
            onAdd={() => setMomoAccounts([...momoAccounts, { provider: "", number: "", name: "" }])}
            onRemove={(i) => setMomoAccounts(momoAccounts.filter((_: unknown, idx: number) => idx !== i))}
          >
            {(i) => {
              const a = getMoMoAccount(momoAccounts, i);
              return (
                <>
                  <Field label="Provider"><TextInput value={a.provider} onChange={(v) => setAccountAt(i, { provider: v })} placeholder="MTN MoMo" /></Field>
                  <Field label="Number"><TextInput value={a.number} onChange={(v) => setAccountAt(i, { number: v })} placeholder="024 000 0000" /></Field>
                  <Field label="Account Name"><TextInput value={a.name} onChange={(v) => setAccountAt(i, { name: v })} placeholder="CASA UENR" /></Field>
                </>
              );
            }}
          </AddRemove>
        </div>

        <AddRemove
          count={momoSteps.length}
          addLabel="Add step"
          itemLabel="Step"
          getTitle={(i) => getMoMoStep(momoSteps, i).title}
          onAdd={() => setMomoSteps([...momoSteps, { title: "", body: "" }])}
          onRemove={(i) => setMomoSteps(momoSteps.filter((_: unknown, idx: number) => idx !== i))}
        >
          {(i) => {
            const s = getMoMoStep(momoSteps, i);
            return (
              <>
                <Field label="Title"><TextInput value={s.title} onChange={(v) => setStepAt(i, { title: v })} placeholder="Open your MoMo wallet" /></Field>
                <Field label="Body"><AreaInput value={s.body} onChange={(v) => setStepAt(i, { body: v })} rows={2} /></Field>
              </>
            );
          }}
        </AddRemove>
      </div>

      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">In-Person Giving</h4>
        <Field label="Title"><TextInput value={(value?.inPersonTitle as string) ?? ""} onChange={(v) => onUpdate({ inPersonTitle: v })} placeholder="In-Person Giving" /></Field>
        <Field label="Description"><AreaInput value={(value?.inPersonDescription as string) ?? ""} onChange={(v) => onUpdate({ inPersonDescription: v })} rows={3} /></Field>
      </div>
    </div>
  );
}

function FooterForm({ value, onUpdate }: { value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  const social = (value?.social as Social[]) ?? [];
  const setSocial = (social: unknown[]) => onUpdate({ social });
  const setSocialAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...social];
    next[i] = { ...(next[i] || {}), ...patch };
    setSocial(next);
  };

  const serviceTimes = (value?.serviceTimes as FooterServiceTime[]) ?? [];
  const setServiceTimes = (items: unknown[]) => onUpdate({ serviceTimes: items });
  const setStAt = (i: number, patch: Record<string, unknown>) => {
    const next = [...serviceTimes];
    next[i] = { ...(next[i] || {}), ...patch };
    setServiceTimes(next);
  };

  return (
    <div className="space-y-4">
      <Field label="Brand heading"><TextInput value={(value?.brandHeading as string) ?? ""} onChange={(v) => onUpdate({ brandHeading: v })} placeholder="CASA UENR" /></Field>
      <Field label="Brand description"><AreaInput value={(value?.brandDescription as string) ?? ""} onChange={(v) => onUpdate({ brandDescription: v })} rows={2} /></Field>

      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">Service Times (Footer)</h4>
        <AddRemove
          count={serviceTimes.length}
          addLabel="Add service time"
          itemLabel="Service"
          getTitle={(i) => getFooterServiceTime(serviceTimes, i).name}
          onAdd={() => setServiceTimes([...serviceTimes, { name: "", detail: "" }])}
          onRemove={(i) => setServiceTimes(serviceTimes.filter((_: unknown, idx: number) => idx !== i))}
        >
          {(i) => {
            const st = getFooterServiceTime(serviceTimes, i);
            return (
              <>
                <Field label="Name"><TextInput value={st.name} onChange={(v) => setStAt(i, { name: v })} placeholder="Sunday Main Service" /></Field>
                <Field label="Detail"><TextInput value={st.detail} onChange={(v) => setStAt(i, { detail: v })} placeholder="8:00 AM — Sunyani Campus, UENR" /></Field>
              </>
            );
          }}
        </AddRemove>
      </div>

      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-[#94A3B8] mb-3">Social Links</h4>
        <AddRemove
          count={social.length}
          addLabel="Add social link"
          itemLabel="Social"
          getTitle={(i) => getSocial(social, i).label}
          onAdd={() => setSocial([...social, { label: "", href: "" }])}
          onRemove={(i) => setSocial(social.filter((_: unknown, idx: number) => idx !== i))}
        >
          {(i) => {
            const s = getSocial(social, i);
            return (
              <>
                <Field label="Platform"><TextInput value={s.label} onChange={(v) => setSocialAt(i, { label: v })} placeholder="Facebook" /></Field>
                <Field label="URL"><TextInput value={s.href} onChange={(v) => setSocialAt(i, { href: v })} placeholder="https://facebook.com/..." /></Field>
              </>
            );
          }}
        </AddRemove>
      </div>
    </div>
  );
}
