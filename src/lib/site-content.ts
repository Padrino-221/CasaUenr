import { cookies } from "next/headers";
import { db } from "@/lib/prisma";
import { siteDefaults, type SiteSectionKey } from "@/data/siteDefaults";
import { PREVIEW_COOKIE, getSitePreview } from "@/lib/site-preview";

/** Deep-merge saved section data over the default section shape. */
function mergeWithDefaults(saved: unknown, def: unknown): unknown {
  if (saved === undefined || saved === null) return def;
  if (Array.isArray(def)) {
    if (!Array.isArray(saved)) return def;
    if (saved.length === 0) return def;
    return saved.map((item, i) => mergeWithDefaults(item, def[i] ?? def[0] ?? {}));
  }
  if (def && typeof def === "object") {
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return def;
    const out: Record<string, unknown> = { ...(def as Record<string, unknown>) };
    for (const key of Object.keys(saved as Record<string, unknown>)) {
      if (key in out) {
        out[key] = mergeWithDefaults(
          (saved as Record<string, unknown>)[key],
          out[key]
        );
      } else {
        out[key] = (saved as Record<string, unknown>)[key];
      }
    }
    return out;
  }
  if (typeof saved === typeof def) return saved;
  if (typeof def === "number" && typeof saved === "string" && saved.trim() !== "" && !Number.isNaN(Number(saved))) {
    return Number(saved);
  }
  if (typeof def === "string" && typeof saved === "number") return String(saved);
  return def;
}

/** Fetch all site sections, merging saved data with defaults. */
export async function getSiteSections(): Promise<Record<string, unknown>> {
  const previewToken = (await cookies()).get(PREVIEW_COOKIE)?.value;
  if (previewToken) {
    const preview = await getSitePreview(previewToken);
    if (preview) {
      const data: Record<string, unknown> = {};
      for (const key of Object.keys(siteDefaults) as SiteSectionKey[]) {
        data[key] = mergeWithDefaults(preview[key], (siteDefaults as Record<string, unknown>)[key]);
      }
      return data;
    }
  }

  const rows = await db.siteSetting.findMany({
    where: { key: { startsWith: "section_" } },
  });

  const data: Record<string, unknown> = {};
  for (const key of Object.keys(siteDefaults) as SiteSectionKey[]) {
    const saved = rows.find((r) => r.key === `section_${key}`);
    let parsed: unknown = null;
    if (saved?.value) {
      try {
        parsed = JSON.parse(saved.value);
      } catch {
        parsed = null;
      }
    }
    data[key] = mergeWithDefaults(parsed, (siteDefaults as Record<string, unknown>)[key]);
  }
  return data;
}
