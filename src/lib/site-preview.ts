import { db } from "@/lib/prisma";

const PREVIEW_TTL_MS = 30 * 60 * 1000;

export const PREVIEW_COOKIE = "casa_site_preview";

interface PreviewEntry {
  sections: Record<string, unknown>;
  expiresAt: number;
}

function keyFor(token: string): string {
  return `preview:${token}`;
}

export async function setSitePreview(token: string, sections: Record<string, unknown>): Promise<void> {
  const value = JSON.stringify({
    sections,
    expiresAt: Date.now() + PREVIEW_TTL_MS,
  } satisfies PreviewEntry);
  await db.siteSetting.upsert({
    where: { key: keyFor(token) },
    update: { value },
    create: { key: keyFor(token), value },
  });
}

export async function getSitePreview(token: string): Promise<Record<string, unknown> | null> {
  const row = await db.siteSetting.findUnique({ where: { key: keyFor(token) } });
  if (!row?.value) return null;

  let entry: PreviewEntry;
  try {
    entry = JSON.parse(row.value) as PreviewEntry;
  } catch {
    return null;
  }

  if (Date.now() > entry.expiresAt) {
    await db.siteSetting.delete({ where: { key: keyFor(token) } }).catch(() => {});
    return null;
  }

  return entry.sections;
}

export async function clearSitePreview(token: string): Promise<void> {
  await db.siteSetting.delete({ where: { key: keyFor(token) } }).catch(() => {});
}