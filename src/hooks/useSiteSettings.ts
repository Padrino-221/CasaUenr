"use client";

import { useEffect, useState, useCallback } from "react";
import { siteDefaults } from "@/data/siteDefaults";

// Module-level cache
let cache: Record<string, unknown> | null = null;
let inflight: Promise<Record<string, unknown>> | null = null;

function fetchAllSettings(): Promise<Record<string, unknown>> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetch("/api/site-settings")
      .then(async (res) => {
        if (!res.ok) return {};
        return (await res.json()) as Record<string, unknown>;
      })
      .catch(() => ({}))
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export function clearSiteSettingsCache(): void {
  cache = null;
  inflight = null;
}

function resolveSection(section: string): Record<string, unknown> {
  const def = ((siteDefaults as Record<string, unknown>)[section] as Record<string, unknown>) ?? {};
  if (cache && cache[section]) return cache[section] as Record<string, unknown>;
  return def;
}

export interface SiteSettings {
  get: (section: string) => Record<string, unknown>;
}

export function useSiteSettings(): SiteSettings {
  const [, setTick] = useState(0);

  useEffect(() => {
    fetchAllSettings().then(() => setTick((n) => n + 1));
  }, []);

  const get = useCallback((section: string): Record<string, unknown> => resolveSection(section), []);

  return { get };
}
