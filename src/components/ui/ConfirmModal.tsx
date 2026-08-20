"use client";

import { useEffect, useRef } from "react";
import { Warning, X } from "@phosphor-icons/react";
import Portal from "./Portal";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: React.ReactNode;
  cancelLabel?: string;
  danger?: boolean;
  disabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  disabled = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      // Focus the cancel button by default for safety
      cancelRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <Portal>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <div
          className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-md"
          onClick={onCancel}
        />
        <div className="relative bg-white w-full max-w-sm rounded-[24px] shadow-2xl p-6 space-y-5 animate-in zoom-in-[0.98] fade-in duration-200">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-[16px] flex items-center justify-center shrink-0 ${
                danger
                  ? "bg-red-50 text-red-500"
                  : "bg-amber-50 text-amber-500"
              }`}
            >
              <Warning size={22} weight="fill" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-black text-[#0F172A]">{title}</h3>
              <p className="text-sm font-semibold text-[#475569] mt-1 leading-relaxed">
                {message}
              </p>
            </div>
            <button
              onClick={onCancel}
              className="p-1.5 rounded-lg text-[#94A3B8] hover:bg-black/5 hover:text-[#475569] transition-colors shrink-0"
            >
              <X size={16} weight="bold" />
            </button>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              ref={cancelRef}
              onClick={onCancel}
              className="flex-1 px-4 py-2.5 rounded-[14px] bg-slate-100 hover:bg-slate-200 text-[#475569] font-black text-xs uppercase tracking-widest transition-all"
            >
              {cancelLabel}
            </button>
            <button
              onClick={onConfirm}
              disabled={disabled}
              className={`flex-1 px-4 py-2.5 rounded-[14px] font-black text-xs uppercase tracking-widest text-white transition-all inline-flex items-center justify-center gap-2 disabled:opacity-60 ${
                danger
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-[#1E67FC] hover:bg-[#0F53D6]"
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
