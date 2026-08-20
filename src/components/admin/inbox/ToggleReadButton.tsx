"use client";

import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { SpinnerGap } from "@phosphor-icons/react";
import { useToast } from "@/components/ui/Toast";

function ToggleReadButtonInner({
  isRead,
}: {
  isRead: boolean;
}) {
  const { pending } = useFormStatus();
  const toast = useToast();
  const prevPending = useRef(pending);

  useEffect(() => {
    if (prevPending.current && !pending) {
      toast.success(isRead ? "Marked as unread" : "Marked as read");
    }
    prevPending.current = pending;
  }, [pending, toast, isRead]);

  return (
    <button
      type="submit"
      disabled={pending}
      className="px-3 py-2 rounded-[10px] text-[10px] font-extrabold uppercase tracking-widest text-[#475569] hover:bg-[#F4F7FC] hover:text-[#1E67FC] transition-all disabled:opacity-50 inline-flex items-center gap-2"
    >
      {pending && <SpinnerGap size={12} weight="bold" className="animate-spin" />}
      {isRead ? "Mark Unread" : "Mark Read"}
    </button>
  );
}

export default function ToggleReadButton({ isRead }: { isRead: boolean }) {
  return <ToggleReadButtonInner isRead={isRead} />;
}
