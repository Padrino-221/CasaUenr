"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { SpinnerGap } from "@phosphor-icons/react";
import type { ContentStatus } from "@prisma/client";
import { createEvent, updateEvent } from "@/app/admin/events/actions";
import CustomDateTimePicker from "@/components/ui/CustomDateTimePicker";

const inputClass =
  "w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10";

const labelClass = "block text-xs font-black uppercase tracking-widest text-[#475569] mb-2";

export type EventFormValues = {
  id?: string;
  title: string;
  description?: string | null;
  date: string;
  endDate?: string | null;
  time?: string | null;
  venue?: string | null;
  category?: string | null;
  status: ContentStatus;
};

function SubmitButton({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary !w-auto disabled:opacity-60">
      {pending ? <SpinnerGap size={16} weight="bold" className="animate-spin" /> : null}
      <span>{pending ? "Saving…" : editing ? "Save Changes" : "Create Event"}</span>
    </button>
  );
}

export default function EventForm({ event }: { event?: EventFormValues }) {
  const [date, setDate] = useState<Date>(() => event?.date ? new Date(event.date) : new Date());
  const [endDate, setEndDate] = useState<Date | null>(() => event?.endDate ? new Date(event.endDate) : null);

  return (
    <form action={event ? updateEvent : createEvent} className="card-premium p-6 space-y-5 max-w-2xl">
      <input type="hidden" name="eventId" value={event?.id ?? ""} />
      <input type="hidden" name="date" value={date.toISOString()} />
      <input type="hidden" name="endDate" value={endDate ? endDate.toISOString() : ""} />

      <div>
        <label htmlFor="title" className={labelClass}>Event Title *</label>
        <input
          id="title"
          name="title"
          required
          defaultValue={event?.title}
          placeholder="e.g. Joint Campus All-Night"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <CustomDateTimePicker
          label="Start Date & Time"
          value={date}
          onChange={setDate}
        />
        <CustomDateTimePicker
          label="End Date & Time"
          value={endDate || new Date()}
          onChange={setEndDate}
        />
        <div>
          <label htmlFor="venue" className={labelClass}>Venue</label>
          <input
            id="venue"
            name="venue"
            defaultValue={event?.venue ?? ""}
            placeholder="e.g. Main Chapel"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="category" className={labelClass}>Category</label>
          <input
            id="category"
            name="category"
            defaultValue={event?.category ?? ""}
            placeholder="e.g. All-Night, Service, Worship"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="status" className={labelClass}>Status</label>
          <select id="status" name="status" defaultValue={event?.status ?? "DRAFT"} className={inputClass}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>Description</label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={event?.description ?? ""}
          placeholder="What's this event about?"
          className={inputClass}
        />
      </div>

      <SubmitButton editing={!!event} />
    </form>
  );
}
