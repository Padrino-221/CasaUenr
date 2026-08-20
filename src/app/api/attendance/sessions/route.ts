import { NextResponse } from 'next/server';
import { db } from '@/lib/prisma';
import { auth } from '@/auth';
import { recordAudit } from '@/lib/audit';

export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const churchIdParam = searchParams.get('churchId');

  const role = session.user?.role;
  if (!role || (role !== 'LOCAL_ADMIN' && role !== 'REGIONAL_ADMIN')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const churchId = session.user?.churchId;
  const regionId = session.user?.regionId;

  try {
    const page = Math.max(1, Number(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(10, Number(searchParams.get('limit') || '50')));
    const skip = (page - 1) * limit;

    const sessions = await db.event.findMany({
      where: {
        AND: [
          churchIdParam ? { churchId: churchIdParam } : {},
          role === 'LOCAL_ADMIN' ? { churchId: churchId || 'none' } : {},
          role === 'REGIONAL_ADMIN' ? { regionId: regionId || 'none' } : {},
          { category: { not: null } },
        ]
      },
      orderBy: { date: 'desc' },
      skip,
      take: limit
    });
    return NextResponse.json(sessions);
  } catch (err) {
    console.error('Attendance fetch error:', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session || session.user?.role !== 'LOCAL_ADMIN') {
    return NextResponse.json({ error: 'Only local admins can create sessions' }, { status: 403 });
  }

  try {
    const { category, title, date, venue, time } = await request.json();
    const churchId = session.user.churchId;

    if (!churchId) {
      return NextResponse.json({ error: 'Missing church context' }, { status: 400 });
    }

    const event = await db.event.create({
      data: {
        title: title || category,
        category: category || 'Service',
        date: date ? new Date(date) : new Date(),
        time: time || null,
        venue: venue || null,
        status: 'PUBLISHED',
        churchId,
        regionId: session.user.regionId,
      }
    });

    await recordAudit({
      userId: session.user.id ?? '',
      action: 'SESSION_CREATE',
      entity: 'EVENT',
      entityId: event.id,
      metadata: { title: event.title, category: event.category },
    });

    return NextResponse.json(event, { status: 201 });
  } catch (err) {
    console.error('Session creation error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
