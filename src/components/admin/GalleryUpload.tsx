"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { SpinnerGap } from "@phosphor-icons/react";
import ImageUpload from "./ImageUpload";
import { addMediaItem } from "@/app/admin/gallery/actions";
import { useToast } from "@/components/ui/Toast";

function SubmitButton() {
  const { pending } = useFormStatus();
  const toast = useToast();
  const prevPending = useRef(pending);

  useEffect(() => {
    if (prevPending.current && !pending) {
      toast.success("Photo added to gallery!");
    }
    prevPending.current = pending;
  }, [pending, toast]);

  return (
    <button type="submit" disabled={pending} className="btn-primary !py-2.5 !px-4 !text-xs disabled:opacity-60">
      {pending ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
      <span>{pending ? "Adding…" : "Add to Gallery"}</span>
    </button>
  );
}

export default function GalleryUpload({ configured }: { configured: boolean }) {
  const [publicId, setPublicId] = useState("");
  const [url, setUrl] = useState("");
  const asset = publicId ? { publicId, url } : null;

  if (!configured) {
    return (
      <div className="card-premium p-5 sm:p-6">
        <div className="rounded-[var(--radius-md)] border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-700">
          Cloudinary isn&apos;t configured yet — add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and
          CLOUDINARY_API_SECRET to .env to enable uploads.
        </div>
      </div>
    );
  }

  return (
    <form action={addMediaItem} className="card-premium p-5 sm:p-6 gap-4">
      <div className="space-y-3">
        <input type="hidden" name="publicId" value={publicId} />
        <input type="hidden" name="url" value={url} />
        <ImageUpload
          folder="gallery"
          value={publicId}
          onChange={(pid, uploadedUrl) => {
            setPublicId(pid);
            setUrl(uploadedUrl);
          }}
          uploadLabel="Upload Photo"
          replaceLabel="Choose Another"
        />
        <input
          name="title"
          required
          placeholder="Photo title (e.g. Sunday Service, July)"
          className="w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10"
        />
        {asset && <SubmitButton />}
      </div>
    </form>
  );
}
