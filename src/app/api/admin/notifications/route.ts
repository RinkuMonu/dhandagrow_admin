import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getMongoDb } from '@/lib/mongo';
import { formatRelativeTime, isNotificationCategoryEnabled } from '@/lib/notifications';
import { fetchFromBackend } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

const DEFAULT_SETTINGS = {
  emailAlerts: true,
  criticalSpikePush: true,
  billingReceipts: true,
  securityBlock2FA: true,
  userAlerts: true,
  supportAlerts: true,
  leadAlerts: true,
  blogAlerts: true,
  campaignAlerts: true,
  nightlyDigest: false
};

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const backendRes = await fetchFromBackend<any>(`/api/v1/admin/notifications${url.search}`);
  if (!backendRes.error && Array.isArray(backendRes.data?.notifications)) {
    return NextResponse.json(backendRes.data);
  }

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({
        notifications: [],
        settings: DEFAULT_SETTINGS,
        unreadCount: 0,
        totalCount: 0,
        securityCount: 0,
        total: 0,
        page: 1,
        limit: 8,
        totalPages: 1
      });
    }

    const col = mongoDb.collection('admin_notifications');
    const docs = await col.find({}).sort({ createdAt: -1 }).limit(200).toArray();

    const settingsDoc = await mongoDb
      .collection('admin_notification_settings')
      .findOne({ key: 'default' });

    const mergedSettings = { ...DEFAULT_SETTINGS, ...(settingsDoc?.settings || {}) };

    const allEnabledNotifications = docs
      .map((d: any) => ({
        id: String(d.id || d._id),
        title: d.title,
        message: d.message,
        type: d.type || 'info',
        category: d.category || 'System',
        timestamp: d.createdAt ? formatRelativeTime(d.createdAt) : d.timestamp || 'Just now',
        createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : undefined,
        read: Boolean(d.read),
        pinned: Boolean(d.pinned),
        actionUrl: d.actionUrl || undefined
      }))
      .filter((n) => isNotificationCategoryEnabled(n.category, mergedSettings));

    const unreadCount = allEnabledNotifications.filter((n) => !n.read).length;
    const securityCount = allEnabledNotifications.filter(
      (n) => String(n.category || '').toLowerCase() === 'security'
    ).length;
    const totalCount = allEnabledNotifications.length;

    const category = url.searchParams.get('category');
    const search = url.searchParams.get('search')?.trim().toLowerCase() || '';
    const pageParam = url.searchParams.get('page');
    const limitParam = url.searchParams.get('limit');

    let filtered = [...allEnabledNotifications].sort((a, b) => Number(b.pinned) - Number(a.pinned));
    if (category && category !== 'all') {
      if (category === 'unread') {
        filtered = filtered.filter((n) => !n.read);
      } else {
        filtered = filtered.filter(
          (n) => String(n.category || '').toLowerCase() === category.toLowerCase()
        );
      }
    }
    if (search) {
      filtered = filtered.filter(
        (n) =>
          String(n.title || '').toLowerCase().includes(search) ||
          String(n.message || '').toLowerCase().includes(search) ||
          String(n.category || '').toLowerCase().includes(search)
      );
    }

    const total = filtered.length;
    let paged = filtered;
    let safePage = 1;
    let limit = total || 8;
    let totalPages = 1;
    if (pageParam || limitParam) {
      const p = Math.max(1, Number(pageParam || 1));
      limit = Math.max(1, Math.min(200, Number(limitParam || 8)));
      totalPages = Math.max(1, Math.ceil(total / limit));
      safePage = Math.min(p, totalPages);
      const start = (safePage - 1) * limit;
      paged = filtered.slice(start, start + limit);
    }

    return NextResponse.json({
      notifications: paged,
      settings: mergedSettings,
      unreadCount,
      totalCount,
      securityCount,
      total,
      page: safePage,
      limit,
      totalPages
    });
  } catch (err: any) {
    console.error('Error fetching notifications:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to load notifications' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    const col = mongoDb.collection('admin_notifications');
    const action = String(body?.action || '');

    if (action === 'markRead' && body?.id) {
      await col.updateOne({ id: String(body.id) }, { $set: { read: true } });
      return NextResponse.json({ success: true });
    }

    if (action === 'markAllRead') {
      await col.updateMany({}, { $set: { read: true } });
      return NextResponse.json({ success: true });
    }

    if (action === 'togglePin' && body?.id) {
      const existing = await col.findOne({ id: String(body.id) });
      if (existing) {
        await col.updateOne({ id: String(body.id) }, { $set: { pinned: !existing.pinned } });
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'saveSettings' && body?.settings) {
      await mongoDb
        .collection('admin_notification_settings')
        .updateOne(
          { key: 'default' },
          { $set: { key: 'default', settings: body.settings, updatedAt: new Date() } },
          { upsert: true }
        );
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err: any) {
    console.error('Error updating notifications:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to update notifications' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  const clearRead = url.searchParams.get('clearRead') === 'true';

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    const col = mongoDb.collection('admin_notifications');
    if (clearRead) {
      await col.deleteMany({ read: true });
      return NextResponse.json({ success: true });
    }
    if (id) {
      await col.deleteOne({ id });
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: 'id or clearRead=true is required' }, { status: 400 });
  } catch (err: any) {
    console.error('Error deleting notifications:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to delete notifications' },
      { status: 500 }
    );
  }
}
