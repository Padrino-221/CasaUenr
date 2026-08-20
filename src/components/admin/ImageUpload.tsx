"use client";

import { useRef, useState } from "react";
import { Trash, UploadSimple, SpinnerGap } from "@phosphor-icons/react";
import { cldImageUrl } from "@/lib/cloudinary-client";

/**
 * Site-builder style image upload: signed upload via /api/cloudinary/sign
 * with a live preview and a remove button (no Cloudinary widget).
 */
export default function ImageUpload({
  folder,
  value,
  onChange,
  aspectClass = "aspect-[4/3]",
  maxWidthClass = "max-w-[360px]",
  previewWidth = 600,
  uploadLabel = "Upload Image",
  replaceLabel = "Replace Image",
}: {
  folder: string;
  /** Current Cloudinary public id (empty string when none). */
  value: string;
  /** Called with the uploaded public id and secure url (both empty on remove). */
  onChange: (publicId: string, url: string) => void;
  aspectClass?: string;
  maxWidthClass?: string;
  previewWidth?: number;
  uploadLabel?: string;
  replaceLabel?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const signRes = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder }),
      });
      if (!signRes.ok) return;

      const { signature, timestamp, folder: signedFolder, cloudName, apiKey } = await signRes.json();

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);
      formData.append("folder", signedFolder);
      formData.append("resource_type", "image");

      const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: formData,
      });
      if (!uploadRes.ok) return;

      const uploaded = await uploadRes.json();
      onChange(uploaded.public_id as string, (uploaded.secure_url as string) ?? "");
      if (inputRef.current) inputRef.current.value = "";
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {value && (
        <div
          className={`relative w-full ${aspectClass} ${maxWidthClass} rounded-[14px] overflow-hidden border border-black/10`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cldImageUrl(value, previewWidth)} alt="Upload preview" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("", "")}
            className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 text-white hover:bg-red-500 transition-colors"
            title="Remove image"
          >
            <Trash size={14} />
          </button>
        </div>
      )}
      <label className="inline-flex items-center gap-2 bg-[#1E67FC]/5 hover:bg-[#1E67FC]/10 text-[#1E67FC] rounded-[12px] text-sm font-bold px-4 py-2.5 cursor-pointer transition-colors w-fit disabled:opacity-60">
        {uploading ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : <UploadSimple size={16} weight="bold" />}
        <span>{uploading ? "Uploading…" : value ? replaceLabel : uploadLabel}</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          disabled={uploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </label>
    </div>
  );
}
