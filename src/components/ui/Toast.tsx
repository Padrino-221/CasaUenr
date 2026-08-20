"use client";

import { useEffect, useState } from "react";
import { CheckCircle, WarningCircle, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import Portal from "./Portal";

export type ToastType = "success" | "error" | "info";

interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onDismiss: () => void;
}

const ICONS: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle size={18} weight="fill" className="text-emerald-500" />,
  error: <WarningCircle size={18} weight="fill" className="text-red-500" />,
  info: <WarningCircle size={18} weight="fill" className="text-[#1E67FC]" />,
};

const BG_COLORS: Record<ToastType, string> = {
  success: "border-emerald-200 bg-emerald-50",
  error: "border-red-200 bg-red-50",
  info: "border-[#1E67FC]/20 bg-[#EBF2FF]",
};

function Toast({ message, type = "info", duration = 3500, onDismiss }: ToastProps) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // Trigger enter animation on next frame
    const enterFrame = requestAnimationFrame(() => setVisible(true));

    const dismissTimer = setTimeout(() => {
      setExiting(true);
      setTimeout(onDismiss, 300); // match exit animation duration
    }, duration);

    return () => {
      cancelAnimationFrame(enterFrame);
      clearTimeout(dismissTimer);
    };
  }, [duration, onDismiss]);

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg shadow-black/5 backdrop-blur-sm max-w-sm transition-all duration-300 ease-out",
        BG_COLORS[type],
        visible && !exiting
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 translate-y-2 scale-95"
      )}
    >
      <span className="shrink-0">{ICONS[type]}</span>
      <p className="text-sm font-semibold text-[#0F172A] flex-1 min-w-0">{message}</p>
      <button
        onClick={() => {
          setExiting(true);
          setTimeout(onDismiss, 300);
        }}
        className="shrink-0 p-1 rounded-lg hover:bg-black/5 text-[#94A3B8] hover:text-[#475569] transition-colors"
      >
        <X size={14} weight="bold" />
      </button>
    </div>
  );
}

/* ---------- Toast Container (renders a stack of toasts) ---------- */

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <Portal>
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col-reverse gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast
              message={t.message}
              type={t.type}
              duration={t.duration}
              onDismiss={() => onDismiss(t.id)}
            />
          </div>
        ))}
      </div>
    </Portal>
  );
}

/* ---------- Hook for easy usage ---------- */

let toastIdCounter = 0;

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const show = (message: string, type: ToastType = "info", duration?: number) => {
    const id = `toast-${++toastIdCounter}`;
    setToasts((prev) => [...prev, { id, message, type, duration }]);
    return id;
  };

  const success = (message: string, duration?: number) => show(message, "success", duration);
  const error = (message: string, duration?: number) => show(message, "error", duration);
  const info = (message: string, duration?: number) => show(message, "info", duration);

  return { toasts, dismiss, show, success, error, info };
}
