import { NextResponse } from 'next/server';
import { db } from '@/lib/prisma';
import { auth } from '@/auth';
import { recordAudit } from '@/lib/audit';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const role = session.user?.role;
  if (!role || (role !== 'LOCAL_ADMIN' && role !== 'REGIONAL_ADMIN')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;

  try {
    const event = await db.event.findUnique({
      where: { id },
      include: { region: true, church: true }
    });

    if (!event) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    if (role === 'LOCAL_ADMIN' && event.churchId !== session.user?.churchId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (role === 'REGIONAL_ADMIN' && event.regionId !== session.user?.regionId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(event);
  } catch (err) {
    console.error('Session detail fetch error:', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session || session.user?.role !== 'LOCAL_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;

  try {
    const body = await request.json();

    const existing = await db.event.findUnique({ where: { id } });
    if (!existing || existing.churchId !== session.user?.churchId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const event = await db.event.update({
      where: { id },
      data: {
        title: body.title,
        description: body.description,
        venue: body.venue,
        time: body.time,
        category: body.category,
        totalAttendance: body.totalAttendance ?? undefined,
        totalMales: body.totalMales ?? undefined,
        totalFemales: body.totalFemales ?? undefined,
        speaker: body.speaker ?? undefined,
        topic: body.topic ?? undefined,
        challenges: body.challenges ?? undefined,
        attitudeOfExecutives: body.attitudeOfExecutives ?? undefined,
        remarks: body.remarks ?? undefined,
      }
    });

    await recordAudit({
      userId: session.user.id ?? '',
      action: 'SESSION_UPDATE',
      entity: 'EVENT',
      entityId: id,
      metadata: { title: event.title },
    });

    return NextResponse.json(event);
  } catch (err) {
    console.error('Session update error:', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
