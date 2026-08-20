'use client';

import { useEffect, useState } from 'react';
import DesignTokens from '@/components/site/DesignTokens';

interface DesignData {
  colors?: Record<string, string>;
  fonts?: Record<string, string>;
  styles?: Record<string, unknown>;
}

export default function AdminDesignTokens() {
  const [data, setData] = useState<DesignData | null>(null);

  useEffect(() => {
    fetch('/api/site-settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json) {
          setData({
            colors: json.colors,
            fonts: json.fonts,
            styles: json.styles,
          });
        }
      })
      .catch(() => {});
  }, []);

  if (!data) return null;

  return (
    <DesignTokens
      colors={data.colors}
      fonts={data.fonts}
      styles={data.styles}
    />
  );
}
