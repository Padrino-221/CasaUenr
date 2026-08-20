import { NextResponse } from 'next/server';
import { db } from '@/lib/prisma';
import { auth } from '@/auth';
import { recordAudit } from '@/lib/audit';

export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const filterChurchId = searchParams.get('churchId');

  try {
    const role = session.user?.role;
    const churchId = session.user?.churchId;
    const regionId = session.user?.regionId;

    if (!role || (role !== 'LOCAL_ADMIN' && role !== 'REGIONAL_ADMIN')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    let academicYears = [];

    if (role === 'LOCAL_ADMIN') {
      academicYears = await db.academicYear.findMany({
        where: { churchId: churchId || 'none' },
        include: { semesters: true },
        orderBy: { startDate: 'desc' }
      });
    } else {
      academicYears = await db.academicYear.findMany({
        where: {
          church: {
            regionId: regionId || 'none',
            ...(filterChurchId ? { id: filterChurchId } : {})
          }
        },
        include: { semesters: true, church: { select: { name: true } } },
        orderBy: { startDate: 'desc' }
      });
    }

    return NextResponse.json(academicYears);
  } catch (err) {
    console.error('Calendar fetch error:', err);
    return NextResponse.json({ error: 'Failed to fetch calendar data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const role = session.user?.role;
  if (!role || role === 'REGIONAL_ADMIN') {
    return NextResponse.json({ error: 'Forbidden: Only local administrators can modify academic calendars' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { action, semesterId, yearId, name, startDate, endDate } = body;

    if (action === 'TOGGLE_STATUS') {
      const semester = await db.semester.findUnique({ where: { id: semesterId } });
      if (!semester) return NextResponse.json({ error: 'Semester not found' }, { status: 404 });

      if (role === 'LOCAL_ADMIN' && semester.churchId !== session.user?.churchId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      if (semester.status !== 'ACTIVE') {
        await db.semester.updateMany({
          where: { churchId: semester.churchId, status: 'ACTIVE' },
          data: { status: 'CLOSED' }
        });
      }

      const updated = await db.semester.update({
        where: { id: semesterId },
        data: { status: semester.status === 'ACTIVE' ? 'CLOSED' : 'ACTIVE' }
      });

      await recordAudit({
        userId: session.user.id ?? '',
        action: 'SEMESTER_TOGGLE',
        entity: 'SEMESTER',
        entityId: semesterId,
        metadata: { status: updated.status },
      });

      return NextResponse.json(updated);
    }

    if (action === 'CREATE_YEAR') {
      if (role !== 'LOCAL_ADMIN') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      const targetChurchId = session.user?.churchId;
      if (!targetChurchId) {
        return NextResponse.json({ error: 'Church ID is required' }, { status: 400 });
      }

      const year = await db.academicYear.create({
        data: {
          name,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          churchId: targetChurchId,
        }
      });

      await recordAudit({
        userId: session.user.id ?? '',
        action: 'YEAR_CREATE',
        entity: 'ACADEMIC_YEAR',
        entityId: year.id,
        metadata: { name },
      });

      return NextResponse.json(year);
    }

    if (action === 'UPDATE_YEAR') {
      const year = await db.academicYear.findUnique({ where: { id: yearId } });
      if (!year) return NextResponse.json({ error: 'Year not found' }, { status: 404 });

      if (role === 'LOCAL_ADMIN' && year.churchId !== session.user?.churchId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      const updated = await db.academicYear.update({
        where: { id: yearId },
        data: { name, startDate: new Date(startDate), endDate: new Date(endDate) }
      });

      await recordAudit({
        userId: session.user.id ?? '',
        action: 'YEAR_UPDATE',
        entity: 'ACADEMIC_YEAR',
        entityId: yearId,
        metadata: { name },
      });

      return NextResponse.json(updated);
    }

    if (action === 'CREATE_SEMESTER') {
      const year = await db.academicYear.findUnique({ where: { id: yearId } });
      if (!year) return NextResponse.json({ error: 'Year not found' }, { status: 404 });

      if (role === 'LOCAL_ADMIN' && year.churchId !== session.user?.churchId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      const semester = await db.semester.create({
        data: {
          name,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          academicYearId: yearId,
          churchId: year.churchId,
        }
      });

      await recordAudit({
        userId: session.user.id ?? '',
        action: 'SEMESTER_CREATE',
        entity: 'SEMESTER',
        entityId: semester.id,
        metadata: { name },
      });

      return NextResponse.json(semester);
    }

    if (action === 'UPDATE_SEMESTER') {
      const semester = await db.semester.findUnique({ where: { id: semesterId } });
      if (!semester) return NextResponse.json({ error: 'Semester not found' }, { status: 404 });

      if (role === 'LOCAL_ADMIN' && semester.churchId !== session.user?.churchId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      const updated = await db.semester.update({
        where: { id: semesterId },
        data: { name, startDate: new Date(startDate), endDate: new Date(endDate) }
      });

      await recordAudit({
        userId: session.user.id ?? '',
        action: 'SEMESTER_UPDATE',
        entity: 'SEMESTER',
        entityId: semesterId,
        metadata: { name },
      });

      return NextResponse.json(updated);
    }

    if (action === 'DELETE_SEMESTER') {
      const semester = await db.semester.findUnique({ where: { id: semesterId } });
      if (!semester) return NextResponse.json({ error: 'Semester not found' }, { status: 404 });

      if (role === 'LOCAL_ADMIN' && semester.churchId !== session.user?.churchId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      await db.semester.delete({ where: { id: semesterId } });

      await recordAudit({
        userId: session.user.id ?? '',
        action: 'SEMESTER_DELETE',
        entity: 'SEMESTER',
        entityId: semesterId,
        metadata: { name: semester.name },
      });

      return NextResponse.json({ message: 'Semester deleted' });
    }

    if (action === 'DELETE_YEAR') {
      const year = await db.academicYear.findUnique({ where: { id: yearId } });
      if (!year) return NextResponse.json({ error: 'Year not found' }, { status: 404 });

      if (role === 'LOCAL_ADMIN' && year.churchId !== session.user?.churchId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      await db.academicYear.delete({ where: { id: yearId } });

      await recordAudit({
        userId: session.user.id ?? '',
        action: 'YEAR_DELETE',
        entity: 'ACADEMIC_YEAR',
        entityId: yearId,
        metadata: { name: year.name },
      });

      return NextResponse.json({ message: 'Academic year and associated semesters deleted' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    console.error('Calendar update error:', err);
    const error = err as { code?: string; message?: string };
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'An academic year with this name already exists for this church.' }, { status: 409 });
    }
    return NextResponse.json({ error: error.message || 'Failed to update calendar' }, { status: 500 });
  }
}
