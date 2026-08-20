'use client';

import { useState } from 'react';

export function useCollections() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createCollection = async (data: Record<string, unknown>) => {
    try {
      setIsSubmitting(true);
      const res = await fetch('/api/finance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        window.location.reload();
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateCollection = async (id: string, data: Record<string, unknown>) => {
    try {
      setIsSubmitting(true);
      const res = await fetch('/api/finance', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...data })
      });
      if (res.ok) {
        window.location.reload();
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteCollection = async (id: string) => {
    try {
      const res = await fetch('/api/finance', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        window.location.reload();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  return {
    isSubmitting,
    createCollection,
    updateCollection,
    deleteCollection,
  };
}
