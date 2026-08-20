import { db } from "@/lib/prisma";

export type SiteSettings = {
  whatsappNumber: string;
  whatsappLabel: string;
  momoProvider: string;
  momoNumber: string;
  momoName: string;
  contactEmail: string;
  helplinePhone: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  whatsappNumber: "233200000000",
  whatsappLabel: "Chat with our PR team",
  momoProvider: "MTN MoMo",
  momoNumber: "024 000 0000",
  momoName: "CASA UENR",
  contactEmail: "info@casa-uenr.org",
  helplinePhone: "+233 XX XXX XXXX",
};

export const KEYS: Record<keyof SiteSettings, string> = {
  whatsappNumber: "whatsapp_number",
  whatsappLabel: "whatsapp_label",
  momoProvider: "momo_provider",
  momoNumber: "momo_number",
  momoName: "momo_name",
  contactEmail: "contact_email",
  helplinePhone: "helpline_phone",
};

/** Load site settings from the DB, falling back to defaults for missing keys. */
export async function getSiteSettings(): Promise<SiteSettings> {
  const rows = await db.siteSetting.findMany();
  const map = new Map(rows.map((r) => [r.key, r.value ?? ""]));

  const settings = { ...DEFAULT_SETTINGS } as SiteSettings;
  for (const key of Object.keys(KEYS) as (keyof SiteSettings)[]) {
    const value = map.get(KEYS[key]);
    if (value) settings[key] = value;
  }
  return settings;
}
