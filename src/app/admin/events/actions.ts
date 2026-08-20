"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import { recordAudit } from "@/lib/audit";
import type { ContentStatus } from "@prisma/client";

function parseEventForm(formData: FormData) {
  return {
    title: String(formData.get("title") ?? "").trim(),
    description: (formData.get("description") as string)?.trim() || null,
    date: String(formData.get("date") ?? ""),
    endDate: (formData.get("endDate") as string) || null,
    time: (formData.get("time") as string)?.trim() || null,
    venue: (formData.get("venue") as string)?.trim() || null,
    category: (formData.get("category") as string)?.trim() || null,
    status: (formData.get("status") as ContentStatus) ?? "DRAFT",
  };
}

function scopeFor(user: { role: string; regionId?: string | null; churchId?: string | null }) {
  return {
    regionId: user.role === "REGIONAL_ADMIN" ? (user.regionId ?? null) : null,
    churchId: user.role === "LOCAL_ADMIN" ? (user.churchId ?? null) : null,
  };
}

async function canManage(user: { role: string; regionId?: string | null; churchId?: string | null }, event: { regionId: string | null; churchId: string | null }) {
  if (user.role === "REGIONAL_ADMIN") return event.regionId === user.regionId && !event.churchId;
  if (user.role === "LOCAL_ADMIN") return event.churchId === user.churchId;
  return false;
}

export async function createEvent(formData: FormData) {
  const user = await requireAuth();
  const input = parseEventForm(formData);
  const { regionId, churchId } = scopeFor(user);

  if (!input.title || !input.date) return;

  const event = await db.event.create({
    data: {
      ...input,
      date: new Date(input.date),
      endDate: input.endDate ? new Date(input.endDate) : null,
      regionId,
      churchId,
    },
  });

  await recordAudit({
    userId: user.id,
    action: "EVENT_CREATE",
    entity: "EVENT",
    entityId: event.id,
    metadata: { title: input.title, date: input.date },
  });

  revalidatePath("/admin/events");
  revalidatePath("/events");
  redirect("/admin/events");
}

export async function updateEvent(formData: FormData) {
  const user = await requireAuth();
  const id = String(formData.get("eventId") ?? "");
  const input = parseEventForm(formData);

  const existing = await db.event.findUnique({ where: { id } });
  if (!existing || !(await canManage(user, existing))) redirect("/admin/events");
  if (!input.title || !input.date) return;

  const { regionId, churchId } = scopeFor(user);
  await db.event.update({
    where: { id },
    data: {
      ...input,
      date: new Date(input.date),
      endDate: input.endDate ? new Date(input.endDate) : null,
      regionId,
      churchId,
    },
  });

  await recordAudit({
    userId: user.id,
    action: "EVENT_UPDATE",
    entity: "EVENT",
    entityId: id,
    metadata: { title: input.title, date: input.date },
  });

  revalidatePath("/admin/events");
  revalidatePath("/events");
  redirect("/admin/events");
}

export async function deleteEvent(formData: FormData) {
  const user = await requireAuth();
  const id = String(formData.get("eventId") ?? "");

  const existing = await db.event.findUnique({ where: { id } });
  if (!existing || !(await canManage(user, existing))) return;

  await db.event.delete({ where: { id } });

  await recordAudit({
    userId: user.id,
    action: "EVENT_DELETE",
    entity: "EVENT",
    entityId: id,
    metadata: { title: existing.title },
  });

  revalidatePath("/admin/events");
  revalidatePath("/events");
}
