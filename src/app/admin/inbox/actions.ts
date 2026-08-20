"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import { recordAudit } from "@/lib/audit";

export async function toggleRead(formData: FormData) {
  const user = await requireAuth();
  const id = String(formData.get("messageId") ?? "");
  const status = formData.get("status") === "READ" ? "NEW" : "READ";

  await db.contactMessage.update({ where: { id }, data: { status } });

  await recordAudit({
    userId: user.id,
    action: "MESSAGE_TOGGLE_READ",
    entity: "CONTACT_MESSAGE",
    entityId: id,
    metadata: { status },
  });

  revalidatePath("/admin/inbox");
}

export async function deleteMessage(formData: FormData) {
  const user = await requireAuth();
  const id = String(formData.get("messageId") ?? "");

  await db.contactMessage.delete({ where: { id } });

  await recordAudit({
    userId: user.id,
    action: "MESSAGE_DELETE",
    entity: "CONTACT_MESSAGE",
    entityId: id,
  });

  revalidatePath("/admin/inbox");
}
