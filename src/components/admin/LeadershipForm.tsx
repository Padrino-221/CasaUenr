"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { SpinnerGap } from "@phosphor-icons/react";
import { createLeader, updateLeader } from "@/app/admin/leadership/actions";
import ImageUpload from "./ImageUpload";

const inputClass =
  "w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10";

const labelClass = "block text-xs font-black uppercase tracking-widest text-[#475569] mb-2";

export type LeaderFormValues = {
  id?: string;
  name: string;
  portfolio: string;
  program?: string | null;
  photo?: string | null;
  order: number;
  active: boolean;
};

function SubmitButton({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary !w-auto disabled:opacity-60">
      {pending ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
      <span>{pending ? "Saving…" : editing ? "Save Changes" : "Add Leader"}</span>
    </button>
  );
}

export default function LeadershipForm({
  leader,
  configured,
}: {
  leader?: LeaderFormValues;
  configured: boolean;
}) {
  const [photo, setPhoto] = useState<string | null>(leader?.photo ?? null);

  return (
    <form action={leader ? updateLeader : createLeader} className="card-premium p-6 space-y-5 max-w-2xl">
      <input type="hidden" name="leaderId" value={leader?.id ?? ""} />
      <input type="hidden" name="photo" value={photo ?? ""} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="name" className={labelClass}>Full Name *</label>
          <input id="name" name="name" required defaultValue={leader?.name} placeholder="e.g. Kwame Mensah" className={inputClass} />
        </div>
        <div>
          <label htmlFor="portfolio" className={labelClass}>Portfolio *</label>
          <input id="portfolio" name="portfolio" required defaultValue={leader?.portfolio} placeholder="e.g. President" className={inputClass} />
        </div>
        <div>
          <label htmlFor="program" className={labelClass}>Academic Program</label>
          <input id="program" name="program" defaultValue={leader?.program ?? ""} placeholder="e.g. Computer Science" className={inputClass} />
        </div>
        <div>
          <label htmlFor="order" className={labelClass}>Display Order</label>
          <input id="order" name="order" type="number" defaultValue={leader?.order ?? 0} className={inputClass} />
        </div>
      </div>

      <div>
        <span className={labelClass}>Photo</span>
        {configured ? (
          <ImageUpload
            folder="leadership"
            value={photo ?? ""}
            onChange={(pid) => setPhoto(pid || null)}
            uploadLabel="Upload Photo"
            replaceLabel="Replace Photo"
            aspectClass="aspect-square"
            maxWidthClass="max-w-[160px]"
            previewWidth={200}
          />
        ) : (
          <div className="rounded-[var(--radius-md)] border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-700">
            Cloudinary isn&apos;t configured yet — add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and
            CLOUDINARY_API_SECRET to .env to enable uploads.
          </div>
        )}
      </div>

      <label className="flex items-center gap-2.5 text-sm font-bold text-[#475569]">
        <input
          type="checkbox"
          name="active"
          defaultChecked={leader?.active ?? true}
          className="w-4 h-4 rounded border-[#E2E8F0] accent-[#1E67FC]"
        />
        Active (shown on the About page)
      </label>

      <SubmitButton editing={!!leader} />
    </form>
  );
}
