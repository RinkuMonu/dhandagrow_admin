import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getMongoDb } from '@/lib/mongo';

export const dynamic = 'force-dynamic';

const COLLECTION = 'admin_report_schedules';

function computeNextRunAt(frequency: string, dayOfWeek: string, timeStr: string): string {
  const now = new Date();
  const [hh, mm] = (timeStr || '09:00').split(':').map((n) => parseInt(n, 10) || 0);
  const next = new Date(now);
  next.setHours(hh, mm, 0, 0);

  const freq = frequency.toLowerCase();
  if (freq === 'daily') {
    if (next <= now) next.setDate(next.getDate() + 1);
    return next.toISOString();
  }

  if (freq === 'monthly') {
    next.setDate(1);
    if (next <= now) next.setMonth(next.getMonth() + 1);
    return next.toISOString();
  }

  // Weekly
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const targetDay = Math.max(0, dayNames.indexOf((dayOfWeek || 'monday').toLowerCase()));
  const diff = (targetDay - next.getDay() + 7) % 7;
  next.setDate(next.getDate() + diff);
  if (next <= now) next.setDate(next.getDate() + 7);
  return next.toISOString();
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ schedules: [], error: 'Database unavailable' }, { status: 503 });
    }
    const docs = await mongoDb
      .collection(COLLECTION)
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    const schedules = docs.map((d: any) => ({
      id: String(d.id || d._id),
      category: d.category || 'Overview',
      range: d.range || 'Last 30 Days',
      frequency: d.frequency || 'Weekly',
      dayOfWeek: d.dayOfWeek || 'Monday',
      time: d.time || '09:00',
      format: d.format || 'CSV',
      recipientEmail: d.recipientEmail || 'admin@dhandagrow.com',
      active: d.active !== false,
      nextRunAt: d.nextRunAt || computeNextRunAt(d.frequency || 'Weekly', d.dayOfWeek || 'Monday', d.time || '09:00'),
      createdAt: d.createdAt || new Date().toISOString()
    }));
    return NextResponse.json({ schedules });
  } catch (err: any) {
    return NextResponse.json({ schedules: [], error: err?.message || 'Failed to load schedules' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const category = String(body.category || 'Overview').trim();
    const range = String(body.range || 'Last 30 Days').trim();
    const frequency = String(body.frequency || 'Weekly').trim();
    const dayOfWeek = String(body.dayOfWeek || 'Monday').trim();
    const time = String(body.time || '09:00').trim();
    const format = String(body.format || 'CSV').trim();
    const recipientEmail = String(body.recipientEmail || '').trim();

    if (!recipientEmail || !recipientEmail.includes('@')) {
      return NextResponse.json({ error: 'Valid recipient email is required.' }, { status: 400 });
    }

    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    const id = `sched-${Date.now()}`;
    const doc = {
      id,
      category,
      range,
      frequency,
      dayOfWeek,
      time,
      format,
      recipientEmail,
      active: true,
      nextRunAt: computeNextRunAt(frequency, dayOfWeek, time),
      createdAt: new Date().toISOString()
    };

    await mongoDb.collection(COLLECTION).insertOne(doc);
    return NextResponse.json({ schedule: doc }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to create schedule' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const id = String(body.id || '').trim();
    if (!id) return NextResponse.json({ error: 'Schedule id is required' }, { status: 400 });

    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    const active = Boolean(body.active);
    await mongoDb.collection(COLLECTION).updateOne({ id }, { $set: { active } });
    return NextResponse.json({ ok: true, id, active });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to update schedule' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id')?.trim();
    if (!id) return NextResponse.json({ error: 'Schedule id is required' }, { status: 400 });

    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    await mongoDb.collection(COLLECTION).deleteOne({ id });
    return NextResponse.json({ ok: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to delete schedule' }, { status: 500 });
  }
}
