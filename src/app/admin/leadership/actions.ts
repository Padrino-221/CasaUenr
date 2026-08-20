"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import { recordAudit } from "@/lib/audit";
import { deleteCloudinaryAssets } from "@/lib/cloudinary";

function parseForm(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    portfolio: String(formData.get("portfolio") ?? "").trim(),
    program: (formData.get("program") as string)?.trim() || null,
    photo: (formData.get("photo") as string)?.trim() || null,
    order: Number(formData.get("order") ?? 0) || 0,
    active: formData.get("active") === "on",
  };
}

export async function createLeader(formData: FormData) {
  const user = await requireRoles(["REGIONAL_ADMIN"]);
  const input = parseForm(formData);
  if (!input.name || !input.portfolio) return;

  const leader = await db.leadershipMember.create({ data: input });

  await recordAudit({
    userId: user.id,
    action: "LEADER_CREATE",
    entity: "LEADERSHIP_MEMBER",
    entityId: leader.id,
    metadata: { name: input.name, portfolio: input.portfolio },
  });

  revalidatePath("/admin/leadership");
  revalidatePath("/about");
  redirect("/admin/leadership");
}

export async function updateLeader(formData: FormData) {
  const user = await requireRoles(["REGIONAL_ADMIN"]);
  const id = String(formData.get("leaderId") ?? "");
  const input = parseForm(formData);

  const existing = await db.leadershipMember.findUnique({ where: { id } });
  if (!existing) redirect("/admin/leadership");
  if (!input.name || !input.portfolio) return;

  await db.leadershipMember.update({ where: { id }, data: input });

  await recordAudit({
    userId: user.id,
    action: "LEADER_UPDATE",
    entity: "LEADERSHIP_MEMBER",
    entityId: id,
    metadata: { name: input.name, portfolio: input.portfolio },
  });

  // Clean up replaced photo if it changed
  if (existing.photo && existing.photo !== input.photo) {
    await deleteCloudinaryAssets([existing.photo]);
  }

  revalidatePath("/admin/leadership");
  revalidatePath("/about");
  redirect("/admin/leadership");
}

export async function deleteLeader(formData: FormData) {
  const user = await requireRoles(["REGIONAL_ADMIN"]);
  const id = String(formData.get("leaderId") ?? "");

  const existing = await db.leadershipMember.findUnique({ where: { id } });
  if (!existing) return;

  await db.leadershipMember.delete({ where: { id } });
  if (existing.photo) await deleteCloudinaryAssets([existing.photo]);

  await recordAudit({
    userId: user.id,
    action: "LEADER_DELETE",
    entity: "LEADERSHIP_MEMBER",
    entityId: id,
    metadata: { name: existing.name },
  });

  revalidatePath("/admin/leadership");
  revalidatePath("/about");
}
