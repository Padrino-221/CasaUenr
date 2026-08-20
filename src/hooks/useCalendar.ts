'use client';

import { useState, useCallback } from 'react';

interface AcademicYear {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  chapterId?: string;
  churchId?: string;
  semesters: Semester[];
  chapter?: { name: string };
}

interface Semester {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: string;
  academicYearId: string;
  chapterId?: string;
  churchId?: string;
}

export function useCalendar() {
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCalendar = useCallback(async (chapterId?: string) => {
    try {
      setLoading(true);
      const params = chapterId ? `?chapterId=${chapterId}` : '';
      const res = await fetch(`/api/calendar${params}`);
      if (res.ok) {
        const data = await res.json();
        setAcademicYears(data);
      }
    } catch {
      console.error('Failed to fetch calendar');
    } finally {
      setLoading(false);
    }
  }, []);

  const createYear = async (data: { name: string; startDate: string; endDate: string }) => {
    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CREATE_YEAR', ...data })
      });
      if (res.ok) {
        await fetchCalendar();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const updateYear = async (yearId: string, data: { name: string; startDate: string; endDate: string }) => {
    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_YEAR', yearId, ...data })
      });
      if (res.ok) {
        await fetchCalendar();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const deleteYear = async (yearId: string) => {
    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'DELETE_YEAR', yearId })
      });
      if (res.ok) {
        await fetchCalendar();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const createSemester = async (yearId: string, data: { name: string; startDate: string; endDate: string }) => {
    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CREATE_SEMESTER', yearId, ...data })
      });
      if (res.ok) {
        await fetchCalendar();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const updateSemester = async (semesterId: string, data: { name: string; startDate: string; endDate: string }) => {
    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_SEMESTER', semesterId, ...data })
      });
      if (res.ok) {
        await fetchCalendar();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const deleteSemester = async (semesterId: string) => {
    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'DELETE_SEMESTER', semesterId })
      });
      if (res.ok) {
        await fetchCalendar();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const toggleSemester = async (semesterId: string) => {
    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'TOGGLE_STATUS', semesterId })
      });
      if (res.ok) {
        await fetchCalendar();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  return {
    academicYears,
    loading,
    fetchCalendar,
    createYear,
    updateYear,
    deleteYear,
    createSemester,
    updateSemester,
    deleteSemester,
    toggleSemester,
  };
}
