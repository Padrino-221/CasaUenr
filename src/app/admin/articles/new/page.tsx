"use client";

import { useState } from "react";
import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, FloppyDisk } from "@phosphor-icons/react";
import { createArticle } from "../actions";
import RichTextEditor from "@/components/admin/RichTextEditor";

const inputCls = "w-full bg-white border border-black/15 rounded-[12px] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1E67FC]/30 focus:border-[#1E67FC] transition-all font-semibold";

export default function NewArticlePage() {
  const [content, setContent] = useState("");
  const [, formAction, pending] = useActionState(
    createArticle,
    null as unknown
  );

  return (
    <div className="space-y-8 stagger-fade-in">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#1E67FC] block mb-2">
              News & Articles
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight leading-none">
              New Article
            </h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">
              Write and publish a new article
            </p>
          </div>
          <Link href="/admin/articles" className="btn-glass-alt !text-xs">
            <ArrowLeft size={14} weight="bold" />
            <span>Back to Articles</span>
          </Link>
        </div>
      </header>

      <form action={formAction} className="card-premium p-6 sm:p-8 space-y-5 max-w-3xl">
        <div>
          <label className="text-sm font-bold text-[#0F172A] block mb-1.5">Title *</label>
          <input name="title" required placeholder="Article title" className={inputCls} />
        </div>

        <div>
          <label className="text-sm font-bold text-[#0F172A] block mb-1.5">Excerpt</label>
          <textarea name="excerpt" rows={2} placeholder="Short summary (shown in listings)" className={`${inputCls} resize-y`} />
        </div>

        <div>
          <label className="text-sm font-bold text-[#0F172A] block mb-1.5">Content *</label>
          <RichTextEditor value={content} onChange={setContent} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-bold text-[#0F172A] block mb-1.5">Author Name</label>
            <input name="authorName" placeholder="Author name (defaults to your name)" className={inputCls} />
          </div>
          <div>
            <label className="text-sm font-bold text-[#0F172A] block mb-1.5">Category</label>
            <input name="category" placeholder="e.g. News, Devotion, Event Report" className={inputCls} />
          </div>
        </div>

        <div>
          <label className="text-sm font-bold text-[#0F172A] block mb-1.5">Status</label>
          <select name="status" className={inputCls}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={pending} className="btn-lux-primary !h-10 !px-5 !text-xs">
            <FloppyDisk size={14} weight="bold" />
            <span>{pending ? "Creating..." : "Create Article"}</span>
          </button>
          <Link href="/admin/articles" className="text-xs font-bold text-[#475569] hover:text-[#0F172A] transition-colors">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
