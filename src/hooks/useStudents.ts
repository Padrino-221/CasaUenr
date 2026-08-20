'use client';

import { useState } from 'react';

export function useStudents() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createStudent = async (data: Record<string, unknown>) => {
    try {
      setIsSubmitting(true);
      const res = await fetch('/api/students', {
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

  const updateStudent = async (id: string, data: Record<string, unknown>) => {
    try {
      setIsSubmitting(true);
      const res = await fetch('/api/students', {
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

  const deleteStudent = async (id: string) => {
    try {
      const res = await fetch('/api/students', {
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
    createStudent,
    updateStudent,
    deleteStudent,
  };
}
