"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import { recordAudit } from "@/lib/audit";
import { deleteCloudinaryAssets } from "@/lib/cloudinary";

function scopeFor(user: { role: string; regionId?: string | null; churchId?: string | null }) {
  return {
    regionId: user.role === "REGIONAL_ADMIN" ? (user.regionId ?? null) : null,
    churchId: user.role === "LOCAL_ADMIN" ? (user.churchId ?? null) : null,
  };
}

export async function addMediaItem(formData: FormData) {
  const user = await requireAuth();
  const { regionId, churchId } = scopeFor(user);

  const title = String(formData.get("title") ?? "").trim();
  const publicId = String(formData.get("publicId") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  if (!title || !publicId || !url) return;

  const media = await db.mediaItem.create({
    data: { title, publicId, url, type: "IMAGE", uploadedById: user.id, regionId, churchId },
  });

  await recordAudit({
    userId: user.id,
    action: "MEDIA_CREATE",
    entity: "MEDIA",
    entityId: media.id,
    metadata: { title, publicId },
  });

  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
}

export async function deleteMediaItem(formData: FormData) {
  const user = await requireAuth();
  const id = String(formData.get("mediaId") ?? "");

  const existing = await db.mediaItem.findUnique({ where: { id } });
  if (!existing) return;

  // Scope check
  if (user.role === "REGIONAL_ADMIN" && existing.regionId !== user.regionId) return;
  if (user.role === "LOCAL_ADMIN" && existing.churchId !== user.churchId) return;

  await db.mediaItem.delete({ where: { id } });
  await deleteCloudinaryAssets([existing.publicId]);

  await recordAudit({
    userId: user.id,
    action: "MEDIA_DELETE",
    entity: "MEDIA",
    entityId: id,
    metadata: { title: existing.title },
  });

  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
}
