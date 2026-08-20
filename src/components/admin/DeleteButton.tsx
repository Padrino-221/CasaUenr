"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { SpinnerGap } from "@phosphor-icons/react";
import { useToast } from "@/components/ui/Toast";
import ConfirmModal from "@/components/ui/ConfirmModal";

function DeleteButtonInner({
  confirmMessage,
  className = "p-2 rounded-[10px] text-[#475569] hover:bg-red-50 hover:text-red-600 transition-all",
  children,
}: {
  confirmMessage: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  const toast = useToast();
  const prevPending = useRef(pending);
  const [showConfirm, setShowConfirm] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (prevPending.current && !pending) {
      toast.success("Deleted successfully");
      setShowConfirm(false);
    }
    prevPending.current = pending;
  }, [pending, toast]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={className}
        aria-label="Delete"
        disabled={pending}
        onClick={() => {
          formRef.current = triggerRef.current?.closest("form") ?? null;
          setShowConfirm(true);
        }}
      >
        {children}
      </button>

      <ConfirmModal
        open={showConfirm}
        title="Delete item"
        message={confirmMessage}
        confirmLabel={
          pending ? (
            <>
              <SpinnerGap size={14} weight="bold" className="animate-spin" />
              Deleting…
            </>
          ) : (
            "Delete"
          )
        }
        cancelLabel="Cancel"
        danger
        disabled={pending}
        onConfirm={() => {
          if (formRef.current) {
            const submitBtn = document.createElement("button");
            submitBtn.type = "submit";
            submitBtn.style.display = "none";
            formRef.current.appendChild(submitBtn);
            submitBtn.click();
            formRef.current.removeChild(submitBtn);
          }
        }}
        onCancel={() => setShowConfirm(false)}
      />
    </>
  );
}

export default function DeleteButton(props: {
  confirmMessage: string;
  className?: string;
  children: React.ReactNode;
}) {
  return <DeleteButtonInner {...props} />;
}
