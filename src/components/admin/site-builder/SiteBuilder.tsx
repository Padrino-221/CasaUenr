"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  Eye,
  FloppyDisk,
  Palette,
  SquaresFour,
  X,
  CaretRight,
  SpinnerGap,
} from "@phosphor-icons/react";import { siteDefaults } from "@/data/siteDefaults";
import { saveSiteSection } from "@/app/admin/settings/site-actions";
import { clearSiteSettingsCache } from "@/hooks/useSiteSettings";
import { SectionForm } from "./contentForms";
import { BrandingForm, ColorsForm, FlowForm, FontsForm, StylesForm } from "./designForms";
import { useToast, ToastContainer } from "@/components/ui/Toast";

interface SectionDef {
  key: string;
  label: string;
}

interface SidebarGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  sections: SectionDef[];
}

const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    id: "pages",
    label: "Pages",
    icon: <SquaresFour size={15} />,
    sections: [
      { key: "hero", label: "Hero" },
      { key: "home", label: "Home Page" },
      { key: "pillars", label: "Core Pillars" },
      { key: "about", label: "About" },
      { key: "ministries", label: "Ministries" },
      { key: "leadership", label: "Leadership" },
      { key: "events", label: "Events" },
      { key: "gallery", label: "Gallery" },
      { key: "contact", label: "Contact" },
      { key: "give", label: "Give" },
      { key: "footer", label: "Footer" },
    ],
  },
  {
    id: "design",
    label: "Design",
    icon: <Palette size={15} />,
    sections: [
      { key: "branding", label: "Brand" },
      { key: "fonts", label: "Fonts" },
      { key: "colors", label: "Colors" },
      { key: "styles", label: "Styles" },
      { key: "flow", label: "Navigation" },
    ],
  },
];

const ALL_SECTIONS = SIDEBAR_GROUPS.flatMap((g) => g.sections);

const SECTION_PREVIEW_URLS: Record<string, string> = {
  hero: "/",
  home: "/",
  pillars: "/",
  footer: "/",
  about: "/about",
  leadership: "/about",
  ministries: "/ministries",
  events: "/events",
  gallery: "/gallery",
  contact: "/contact",
  give: "/give",
  branding: "/",
  fonts: "/",
  colors: "/",
  styles: "/",
  flow: "/",
};

function previewUrlFor(section: string): string {
  return SECTION_PREVIEW_URLS[section] || "/";
}

function initialDrafts(): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const key of Object.keys(siteDefaults)) {
    data[key] = JSON.parse(JSON.stringify((siteDefaults as Record<string, unknown>)[key]));
  }
  return data;
}

function DesignForm({ section, value, onUpdate }: { section: string; value: Record<string, unknown>; onUpdate: (patch: Record<string, unknown>) => void }) {
  switch (section) {
    case "branding": return <BrandingForm value={value} onUpdate={onUpdate} />;
    case "fonts": return <FontsForm value={value} onUpdate={onUpdate} />;
    case "colors": return <ColorsForm value={value} onUpdate={onUpdate} />;
    case "styles": return <StylesForm value={value} onUpdate={onUpdate} />;
    case "flow": return <FlowForm value={value} onUpdate={onUpdate} />;
    default: return null;
  }
}

export function SiteBuilder({ onClose }: { onClose: () => void }) {
  const [drafts, setDrafts] = useState<Record<string, unknown>>(() => initialDrafts());
  const [savedDrafts, setSavedDrafts] = useState<Record<string, unknown>>(() => initialDrafts());
  const [history, setHistory] = useState<{ stack: string[]; index: number }>({
    stack: [JSON.stringify(initialDrafts())],
    index: 0,
  });
  const [activeSection, setActiveSection] = useState("hero");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const [confirmClose, setConfirmClose] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewSrc, setPreviewSrc] = useState("/");
  const [expandedGroup, setExpandedGroup] = useState("pages");

  const dirty = JSON.stringify(drafts) !== JSON.stringify(savedDrafts);
  const isDesignSection = SIDEBAR_GROUPS.find((g) => g.id === "design")?.sections.some((s) => s.key === activeSection);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/site-settings");
        if (res.ok) {
          const data = await res.json();
          setDrafts(data);
          setSavedDrafts(JSON.parse(JSON.stringify(data)));
          setHistory({ stack: [JSON.stringify(data)], index: 0 });
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const update = useCallback(
    (section: string, patch: unknown) => {
      const next = { ...drafts, [section]: { ...(drafts[section] as Record<string, unknown> || {}), ...(patch as Record<string, unknown>) } };
      setHistory((h) => {
        const nh = [...h.stack.slice(0, h.index + 1), JSON.stringify(next)].slice(-50);
        return { stack: nh, index: nh.length - 1 };
      });
      setDrafts(next);
    },
    [drafts]
  );

  const undo = () => {
    setHistory((h) => {
      if (h.index <= 0) return h;
      const nextIndex = h.index - 1;
      setDrafts(JSON.parse(h.stack[nextIndex]!));
      return { ...h, index: nextIndex };
    });
  };

  const redo = () => {
    setHistory((h) => {
      if (h.index >= h.stack.length - 1) return h;
      const nextIndex = h.index + 1;
      setDrafts(JSON.parse(h.stack[nextIndex]!));
      return { ...h, index: nextIndex };
    });
  };

  const canUndo = history.index > 0;
  const canRedo = history.index < history.stack.length - 1;

  const saveAll = async () => {
    setSaving(true);
    try {
      const changed = Object.keys(drafts).filter(
        (k) => JSON.stringify(drafts[k]) !== JSON.stringify(savedDrafts[k])
      );
      for (const section of changed) {
        await saveSiteSection(section, JSON.stringify(drafts[section]));
      }
      setSavedDrafts(JSON.parse(JSON.stringify(drafts)));
      clearSiteSettingsCache();
      try {
        await fetch("/api/site-preview", { method: "DELETE" });
      } catch {
        // ignore
      }
      toast.success("All changes saved and published!");
    } catch (err) {
      console.error('Save failed:', err);
      toast.error("Failed to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const requestClose = () => {
    if (dirty) setConfirmClose(true);
    else onClose();
  };

  const discardAndClose = () => {
    setConfirmClose(false);
    onClose();
  };

  const saveAndClose = async () => {
    await saveAll();
    setConfirmClose(false);
    onClose();
  };

  const openPreview = async () => {
    try {
      await fetch("/api/site-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections: drafts }),
      });
    } catch {
      // ignore network failures; preview falls back to saved content
    }
    setPreviewSrc(previewUrlFor(activeSection));
    setPreviewOpen(true);
  };

  // Selecting a section while the preview is open navigates the preview to that section's page.
  const selectSection = (key: string) => {
    setActiveSection(key);
    if (previewOpen) setPreviewSrc(previewUrlFor(key));
  };

  const refreshPreview = async () => {
    try {
      await fetch("/api/site-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections: drafts }),
      });
    } catch {
      // ignore
    }
    setPreviewSrc((s) => (s.includes("?") ? s + "&t=" + Date.now() : s + "?t=" + Date.now()));
  };

  const closePreview = async () => {
    setPreviewOpen(false);
    try {
      await fetch("/api/site-preview", { method: "DELETE" });
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    return () => {
      fetch("/api/site-preview", { method: "DELETE" }).catch(() => {});
    };
  }, []);

  const activeSectionLabel = ALL_SECTIONS.find((s) => s.key === activeSection)?.label ?? "";

  return (
    <div className="fixed inset-0 z-[999] bg-[#f0f0f0] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center gap-2 px-4 py-2 bg-white border-b border-black/10 shrink-0">
        {/* Undo / Redo */}
        <div className="flex items-center gap-0.5">
          <button onClick={undo} disabled={!canUndo} className="p-2 rounded-lg text-[#475569] hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed transition-colors" title="Undo">
            <ArrowCounterClockwise size={17} />
          </button>
          <button onClick={redo} disabled={!canRedo} className="p-2 rounded-lg text-[#475569] hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed transition-colors" title="Redo">
            <ArrowClockwise size={17} />
          </button>
        </div>

        <div className="w-px h-6 bg-black/10 mx-1" />

        {/* Current section label */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-black text-[#94A3B8] uppercase tracking-widest">
            {isDesignSection ? "Design" : "Page"}
          </span>
          <CaretRight size={12} className="text-[#94A3B8]" />
          <span className="text-sm font-black text-[#0F172A]">{activeSectionLabel}</span>
          {dirty && <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" title="Unsaved changes" />}
        </div>

        {/* Spacer + Preview + Save + Close */}
        <div className="ml-auto flex items-center gap-2">
          <button onClick={openPreview} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#475569] border border-black/15 hover:bg-black/5 transition-colors">
            <Eye size={14} weight="bold" />
            <span>Preview</span>
          </button>
          <button onClick={saveAll} disabled={saving} className="btn-lux-primary !h-8 !px-4 !text-[11px]">
            {saving ? <SpinnerGap size={14} weight="bold" className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? "Saving..." : "Save & Publish"}</span>
          </button>
          <button onClick={requestClose} className="p-2 rounded-lg text-[#475569] hover:bg-black/5 transition-colors" title="Close builder">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Main layout: sidebar + canvas */}
      <div className="flex-1 flex min-h-0">
        {/* Left sidebar */}
        <aside className="w-64 shrink-0 bg-white border-r border-black/10 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto py-2">
            {SIDEBAR_GROUPS.map((group) => {
              const isExpanded = expandedGroup === group.id;
              const hasActive = group.sections.some((s) => s.key === activeSection);
              return (
                <div key={group.id}>
                  <button
                    onClick={() => setExpandedGroup(isExpanded ? "" : group.id)}
                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-black uppercase tracking-widest transition-colors ${
                      hasActive ? "text-[#1E67FC]" : "text-[#94A3B8] hover:text-[#475569]"
                    }`}
                  >
                    {group.icon}
                    <span>{group.label}</span>
                    <CaretRight
                      size={12}
                      weight="bold"
                      className={`ml-auto transition-transform ${isExpanded ? "rotate-90" : ""}`}
                    />
                  </button>
                  {isExpanded && (
                    <div className="pb-2">
                      {group.sections.map((section) => {
                        const isActive = activeSection === section.key;
                        return (
                          <button
                            key={section.key}
                            onClick={() => selectSection(section.key)}
                            className={`w-full text-left px-4 py-2 text-[13px] font-semibold transition-all border-l-2 ${
                              isActive
                                ? "border-l-[#1E67FC] bg-[#1E67FC]/5 text-[#1E67FC] font-bold"
                                : "border-l-transparent text-[#475569] hover:bg-black/[0.03] hover:text-[#0F172A]"
                            }`}
                          >
                            {section.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sidebar footer */}
          <div className="p-3 border-t border-black/5">
            <p className="text-[9px] font-black text-[#94A3B8] uppercase tracking-widest text-center">
              {Object.keys(drafts).length} sections
            </p>
          </div>
        </aside>

        {/* Canvas */}
        <div className="flex-1 min-h-0 overflow-y-auto" style={{ backgroundImage: "radial-gradient(circle, rgba(30,103,252,0.06) 1px, transparent 1px)", backgroundSize: "20px 20px" }}>
          <div className="mx-auto my-8 bg-white min-h-[60vh] max-w-[860px] rounded-[20px] border border-black/[0.06] shadow-[0_2px_20px_rgba(0,0,0,0.04)] p-8">
            {loading ? (
              <p className="text-sm text-[#94A3B8]">Loading...</p>
            ) : isDesignSection ? (
              <DesignForm
                section={activeSection}
                value={(drafts[activeSection] as Record<string, unknown>) || {}}
                onUpdate={(patch) => update(activeSection, patch)}
              />
            ) : (
              <SectionForm
                section={activeSection}
                value={(drafts[activeSection] as Record<string, unknown>) || {}}
                onUpdate={(patch) => update(activeSection, patch)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Preview modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-[1000] bg-black/50 flex items-center justify-center p-4 md:p-8">
          <div className="w-full max-w-[1280px] h-full max-h-[90vh] bg-white rounded-[16px] shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-black/10 shrink-0">
              <Eye size={16} className="text-[#1E67FC]" />
              <span className="text-sm font-black text-[#0F172A]">Preview</span>
              <span className="text-xs text-[#94A3B8] hidden sm:block">
                Your unsaved edits are shown — the live site stays unchanged until Save &amp; Publish.
              </span>
              <div className="ml-auto flex items-center gap-1.5">
                <button
                  onClick={refreshPreview}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#475569] border border-black/15 hover:bg-black/5 transition-colors"
                  title="Refresh preview"
                >
                  <ArrowClockwise size={13} weight="bold" />
                  <span>Refresh</span>
                </button>
                <button
                  onClick={closePreview}
                  className="p-2 rounded-lg text-[#475569] hover:bg-black/5 transition-colors"
                  title="Close preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <iframe key={previewSrc} src={previewSrc} title="Site preview" className="w-full flex-1 border-0 bg-white" />
          </div>
        </div>
      )}

      {/* Unsaved changes guard */}
      {confirmClose && (
        <div className="fixed inset-0 z-[1000] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-black text-[#0F172A] mb-2">Unsaved changes</h3>
            <p className="text-sm text-[#475569] mb-6">You have unsaved changes. Save before leaving?</p>
            <div className="flex flex-col gap-2">
              <button onClick={saveAndClose} disabled={saving} className="btn-lux-primary w-full">
                {saving ? <SpinnerGap size={15} weight="bold" className="animate-spin" /> : <FloppyDisk size={15} weight="bold" />}
                <span>{saving ? "Saving..." : "Save & Publish"}</span>
              </button>
              <button onClick={discardAndClose} className="w-full px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-[#475569] rounded-[14px] font-black text-xs uppercase transition-all">
                Discard changes
              </button>
              <button onClick={() => setConfirmClose(false)} className="w-full px-4 py-2.5 text-[#475569] hover:bg-black/5 rounded-[14px] font-bold text-xs transition-all">
                Keep editing
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  );
}
