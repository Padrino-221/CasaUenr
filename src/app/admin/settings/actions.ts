"use server";

import { revalidatePath } from "next/cache";
import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import { recordAudit } from "@/lib/audit";
import { KEYS } from "@/lib/settings";

export async function saveSettings(formData: FormData) {
  const user = await requireRoles(["REGIONAL_ADMIN"]);

  for (const key of Object.values(KEYS)) {
    const value = (formData.get(key) as string)?.trim() ?? "";
    const existing = await db.siteSetting.findUnique({ where: { key } });
    if (existing) {
      await db.siteSetting.update({ where: { key }, data: { value } });
    } else {
      await db.siteSetting.create({ data: { key, value } });
    }
  }

  await recordAudit({
    userId: user.id,
    action: "SETTINGS_SAVE",
    entity: "SETTING",
  });

  revalidatePath("/admin/settings");
  revalidatePath("/");
  revalidatePath("/give");
  revalidatePath("/contact");
}
