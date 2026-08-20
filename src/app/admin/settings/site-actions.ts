"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import { recordAudit } from "@/lib/audit";
import { PREVIEW_COOKIE, clearSitePreview } from "@/lib/site-preview";

/** Save a single section to the database. */
export async function saveSiteSection(
  section: string,
  value: string
): Promise<void> {
  const user = await requireRoles(["REGIONAL_ADMIN", "LOCAL_ADMIN"]);

  const key = `section_${section}`;
  await db.siteSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });

  await recordAudit({
    userId: user.id,
    action: "SITE_SECTION_SAVE",
    entity: "SITE_SECTION",
    entityId: key,
    metadata: { section },
  });

  // Publishing exits preview mode so the live site serves the saved data.
  const cookieStore = await cookies();
  const previewToken = cookieStore.get(PREVIEW_COOKIE)?.value;
  if (previewToken) {
    await clearSitePreview(previewToken);
    cookieStore.delete(PREVIEW_COOKIE);
  }

  revalidatePath("/admin/settings");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/ministries");
  revalidatePath("/events");
  revalidatePath("/gallery");
  revalidatePath("/contact");
  revalidatePath("/give");
  revalidatePath("/news");
}
