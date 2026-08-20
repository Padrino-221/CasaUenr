"use client";

import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { SpinnerGap } from "@phosphor-icons/react";
import { saveSettings } from "@/app/admin/settings/actions";
import type { SiteSettings } from "@/lib/settings";
import { useToast } from "@/components/ui/Toast";

const inputClass =
  "w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10";

const labelClass = "block text-xs font-black uppercase tracking-widest text-[#475569] mb-2";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-black uppercase tracking-[0.25em] text-[#1E67FC] col-span-full">
      {children}
    </h2>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  const toast = useToast();
  const prevPending = useRef(pending);

  useEffect(() => {
    if (prevPending.current && !pending) {
      toast.success("Settings saved successfully!");
    }
    prevPending.current = pending;
  }, [pending, toast]);

  return (
    <button type="submit" disabled={pending} className="btn-primary !w-auto disabled:opacity-60">
      {pending ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
      <span>{pending ? "Saving…" : "Save Settings"}</span>
    </button>
  );
}

export default function SettingsForm({ settings }: { settings: SiteSettings }) {
  return (
    <form action={saveSettings} className="card-premium p-6 sm:p-8 space-y-5 max-w-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <SectionTitle>WhatsApp Widget</SectionTitle>
        <div>
          <label htmlFor="whatsapp_number" className={labelClass}>WhatsApp Number (intl, digits only)</label>
          <input
            id="whatsapp_number"
            name="whatsapp_number"
            defaultValue={settings.whatsappNumber}
            placeholder="e.g. 233240000000"
            className={inputClass}
          />
          <p className="text-xs font-semibold text-[#94A3B8] mt-1.5">
            Used by the floating WhatsApp button. Include country code, no + or spaces.
          </p>
        </div>
        <div>
          <label htmlFor="whatsapp_label" className={labelClass}>WhatsApp Button Label</label>
          <input
            id="whatsapp_label"
            name="whatsapp_label"
            defaultValue={settings.whatsappLabel}
            className={inputClass}
          />
        </div>

        <SectionTitle>MoMo Payment Details</SectionTitle>
        <div>
          <label htmlFor="momo_provider" className={labelClass}>Provider</label>
          <input id="momo_provider" name="momo_provider" defaultValue={settings.momoProvider} className={inputClass} />
        </div>
        <div>
          <label htmlFor="momo_number" className={labelClass}>MoMo Number</label>
          <input id="momo_number" name="momo_number" defaultValue={settings.momoNumber} className={inputClass} />
        </div>
        <div>
          <label htmlFor="momo_name" className={labelClass}>Account Name</label>
          <input id="momo_name" name="momo_name" defaultValue={settings.momoName} className={inputClass} />
        </div>

        <SectionTitle>Direct Contacts</SectionTitle>
        <div>
          <label htmlFor="contact_email" className={labelClass}>Contact Email</label>
          <input id="contact_email" name="contact_email" defaultValue={settings.contactEmail} className={inputClass} />
        </div>
        <div>
          <label htmlFor="helpline_phone" className={labelClass}>Helpline / WhatsApp Phone</label>
          <input id="helpline_phone" name="helpline_phone" defaultValue={settings.helplinePhone} className={inputClass} />
        </div>
      </div>

      <SubmitButton />
    </form>
  );
}
