"use client";

import { useActionState, useState } from "react";
import { SpinnerGap, CheckCircle, PaperPlaneTilt } from "@phosphor-icons/react";
import { submitContactMessage, type ContactState } from "@/app/contact/actions";
import CustomDropdown from "@/components/ui/CustomDropdown";

const inputClass =
  "w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10";

const labelClass = "block text-xs font-black uppercase tracking-widest text-[#475569] mb-2";

const REQUEST_TYPES = ["I'm New", "Need Prayer", "Counseling", "Inquiry"];

export default function ContactForm({ defaultRequestType }: { defaultRequestType?: string }) {
  const [requestType, setRequestType] = useState(defaultRequestType && REQUEST_TYPES.includes(defaultRequestType) ? defaultRequestType : "");
  const [state, formAction, pending] = useActionState<ContactState, FormData>(
    submitContactMessage,
    null
  );

  if (state?.success) {
    return (
      <div className="card-premium p-10 text-center">
        <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={28} weight="fill" />
        </div>
        <h3 className="text-lg font-black text-[#0F172A]">Thank you! We&apos;ve received your message.</h3>
        <p className="text-sm font-semibold text-[#475569] mt-2 leading-relaxed">
          Our team will reach out to you soon. If it&apos;s urgent, call or WhatsApp the helpline below.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="card-premium p-6 sm:p-8 space-y-5">
      <div>
        <h3 className="text-lg font-black text-[#0F172A]">Send us a message</h3>
        <p className="text-xs font-semibold text-[#94A3B8] mt-1">
          Fill in the form and we&apos;ll get back to you.
        </p>
      </div>

      {state?.error && (
        <div className="rounded-[var(--radius-lg)] border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="name" className={labelClass}>Full Name *</label>
          <input id="name" name="name" required placeholder="Your full name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>Phone / WhatsApp</label>
          <input id="phone" name="phone" placeholder="+233 ..." className={inputClass} />
        </div>
        <div>
          <label htmlFor="academicLevel" className={labelClass}>Academic Level & Program</label>
          <input
            id="academicLevel"
            name="academicLevel"
            placeholder="e.g. Level 200, Computer Science"
            className={inputClass}
          />
        </div>
        <div>
          <CustomDropdown
            label="Request Type *"
            options={REQUEST_TYPES.map((t) => ({ label: t, value: t }))}
            value={requestType}
            onChange={setRequestType}
            placeholder="Select one…"
          />
          <input type="hidden" name="requestType" value={requestType} required />
        </div>
      </div>

      <div>
        <label htmlFor="message" className={labelClass}>Message / Prayer Detail *</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          placeholder="Tell us how we can help or what to pray about…"
          className={inputClass}
        />
      </div>

      <button type="submit" disabled={pending} className="btn-primary !w-auto disabled:opacity-60">
        {pending ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : <PaperPlaneTilt size={16} weight="bold" />}
        <span>{pending ? "Sending…" : "Send Message"}</span>
      </button>
    </form>
  );
}
