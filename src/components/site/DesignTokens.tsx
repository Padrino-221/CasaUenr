"use client";

import { useEffect } from "react";

interface DesignTokensProps {
  colors?: Record<string, string>;
  fonts?: Record<string, string>;
  styles?: Record<string, unknown>;
}

/**
 * Injects saved design tokens from the site builder as CSS custom properties.
 * This overrides the hardcoded values in globals.css at runtime.
 */
export default function DesignTokens({ colors, fonts, styles }: DesignTokensProps) {
  useEffect(() => {
    const root = document.documentElement;

    // Apply color tokens
    if (colors) {
      if (colors.primary) {
        root.style.setProperty("--primary", colors.primary);
        // Derive hover color by darkening 15%
        root.style.setProperty("--primary-hover", darkenColor(colors.primary, 0.15));
        root.style.setProperty("--primary-light", lightenColor(colors.primary, 0.85));
      }
      if (colors.primaryDark) root.style.setProperty("--primary-hover", colors.primaryDark);
      if (colors.primaryLight) root.style.setProperty("--primary-light", colors.primaryLight);
      if (colors.accent) root.style.setProperty("--accent-teal", colors.accent);
      if (colors.surface) root.style.setProperty("--bg-main", colors.surface);
      if (colors.text) {
        root.style.setProperty("--text-main", colors.text);
        root.style.setProperty("--color-main", colors.text);
      }
      if (colors.textMuted) {
        root.style.setProperty("--text-muted", colors.textMuted);
        root.style.setProperty("--color-muted", colors.textMuted);
      }
    }

    // Apply font tokens
    if (fonts) {
      if (fonts.displayFont) {
        root.style.setProperty("--font-heading", `${fonts.displayFont}, system-ui, sans-serif`);
      }
      if (fonts.bodyFont) {
        root.style.setProperty("--font-sans", `${fonts.bodyFont}, system-ui, sans-serif`);
        root.style.setProperty("font-family", `${fonts.bodyFont}, system-ui, -apple-system, sans-serif`);
      }
    }

    // Apply style tokens
    if (styles) {
      if (typeof styles.cornerRadius === "number") {
        const r = styles.cornerRadius;
        root.style.setProperty("--radius-sm", `${Math.max(2, r * 0.25)}px`);
        root.style.setProperty("--radius-md", `${Math.max(4, r * 0.4)}px`);
        root.style.setProperty("--radius-lg", `${Math.max(6, r * 0.55)}px`);
        root.style.setProperty("--radius-xl", `${Math.max(8, r * 0.7)}px`);
        root.style.setProperty("--radius-2xl", `${r}px`);
        root.style.setProperty("--radius-3xl", `${Math.min(48, r * 1.25)}px`);
      }
    }

    // Cleanup: reset on unmount
    return () => {
      root.style.removeProperty("--primary");
      root.style.removeProperty("--primary-hover");
      root.style.removeProperty("--primary-light");
      root.style.removeProperty("--accent-teal");
      root.style.removeProperty("--bg-main");
      root.style.removeProperty("--text-main");
      root.style.removeProperty("--color-main");
      root.style.removeProperty("--text-muted");
      root.style.removeProperty("--color-muted");
      root.style.removeProperty("--font-heading");
      root.style.removeProperty("--font-sans");
      root.style.removeProperty("font-family");
      root.style.removeProperty("--radius-sm");
      root.style.removeProperty("--radius-md");
      root.style.removeProperty("--radius-lg");
      root.style.removeProperty("--radius-xl");
      root.style.removeProperty("--radius-2xl");
      root.style.removeProperty("--radius-3xl");
    };
  }, [colors, fonts, styles]);

  // Also load Google Fonts if custom fonts are specified
  useEffect(() => {
    if (!fonts) return;

    const fontsToLoad: string[] = [];
    if (fonts.displayFont && fonts.displayFont !== "Inter" && fonts.displayFont !== "Nunito") {
      fontsToLoad.push(fonts.displayFont);
    }
    if (fonts.bodyFont && fonts.bodyFont !== "Inter" && fonts.bodyFont !== "Nunito" && fonts.bodyFont !== fonts.displayFont) {
      fontsToLoad.push(fonts.bodyFont);
    }

    if (fontsToLoad.length === 0) return;

    const familyParam = fontsToLoad
      .map((f) => `family=${f.replace(/\s+/g, "+")}:wght@400;500;600;700;800`)
      .join("&");

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${familyParam}&display=swap`;
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, [fonts]);

  return null;
}

/** Darken a hex color by a percentage (0-1) */
function darkenColor(hex: string, amount: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const r = Math.round(rgb.r * (1 - amount));
  const g = Math.round(rgb.g * (1 - amount));
  const b = Math.round(rgb.b * (1 - amount));
  return rgbToHex(r, g, b);
}

/** Lighten a hex color by a percentage (0-1) */
function lightenColor(hex: string, amount: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const r = Math.round(rgb.r + (255 - rgb.r) * amount);
  const g = Math.round(rgb.g + (255 - rgb.g) * amount);
  const b = Math.round(rgb.b + (255 - rgb.b) * amount);
  return rgbToHex(r, g, b);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const match = hex.replace("#", "").match(/^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  if (!match) return null;
  return {
    r: parseInt(match[1], 16),
    g: parseInt(match[2], 16),
    b: parseInt(match[3], 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}
