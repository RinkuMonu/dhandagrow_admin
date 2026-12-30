import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getMongoDb } from '@/lib/mongo';
import { formatRelativeTime, isNotificationCategoryEnabled } from '@/lib/notifications';
import { fetchFromBackend } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

const SEED_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'High AI Token Spike Detected',
    message:
      'WhatsApp Automated Sales & Chat Bot generated 34,120 API requests in the last 4 hours, crossing 85% of standard peak thresholds.',
    type: 'warning',
    category: 'AI Engine',
    timestamp: '10 minutes ago',
    read: false,
    pinned: false,
    actionUrl: '/dashboard/ai-content',
    createdAt: new Date(Date.now() - 10 * 60 * 1000)
  },
  {
    id: 'notif-2',
    title: 'New Pro Plus Annual Subscription Activated',
    message:
      'Rajdhani Saree Mandir (Surat) upgraded to Pro Plus Annual Plan (₹28,790) via Razorpay UPI.',
    type: 'success',
    category: 'Billing',
    timestamp: '28 minutes ago',
    read: false,
    pinned: false,
    actionUrl: '/dashboard/billing',
    createdAt: new Date(Date.now() - 28 * 60 * 1000)
  },
  {
    id: 'notif-3',
    title: 'Blocked IP from Admin Sign-in Attempt',
    message:
      'Firewall automatically blocked IP 185.220.101.5 (Tor Exit Node) after 5 repeated invalid 2FA attempts.',
    type: 'alert',
    category: 'Security',
    timestamp: '1 hour ago',
    read: false,
    pinned: false,
    actionUrl: '/dashboard/security',
    createdAt: new Date(Date.now() - 60 * 60 * 1000)
  },
  {
    id: 'notif-4',
    title: '4 High-Intent Leads Received',
    message:
      'New merchant inquiries received from Delhi, Jaipur and Mumbai requesting custom DhandaGrow WhatsApp CRM onboarding.',
    type: 'info',
    category: 'Leads',
    timestamp: '2 hours ago',
    read: true,
    pinned: false,
    actionUrl: '/dashboard/leads',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
  },
  {
    id: 'notif-5',
    title: 'Meta Ad Campaign Performance Milestone',
    message:
      'Weekend Monsoon Combo 40% Off campaign crossed 45,600 reach with 412 verified retail conversions.',
    type: 'success',
    category: 'Campaigns',
    timestamp: '5 hours ago',
    read: true,
    pinned: false,
    actionUrl: '/dashboard/campaigns',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000)
  },
  {
    id: 'notif-6',
    title: 'Automated Database Backup Completed',
    message:
      'Nightly incremental backup of all 1,840 merchant profiles and transaction ledgers encrypted and synced to cold storage.',
    type: 'info',
    category: 'System',
    timestamp: 'Yesterday at 04:00 AM',
    read: true,
    pinned: false,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
  }
];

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
        notifications: SEED_NOTIFICATIONS,
        settings: DEFAULT_SETTINGS,
        unreadCount: SEED_NOTIFICATIONS.filter((n) => !n.read).length
      });
    }

    const col = mongoDb.collection('admin_notifications');
    let docs = await col.find({}).sort({ createdAt: -1 }).toArray();
    if (docs.length === 0) {
      await col.insertMany(SEED_NOTIFICATIONS);
      docs = await col.find({}).sort({ createdAt: -1 }).toArray();
    }

    const settingsDoc = await mongoDb
      .collection('admin_notification_settings')
      .findOne({ key: 'default' });

    const mergedSettings = { ...DEFAULT_SETTINGS, ...(settingsDoc?.settings || {}) };

    const notifications = docs
      .map((d: any) => ({
        id: String(d.id || d._id),
        title: d.title,
        message: d.message,
        type: d.type || 'info',
        category: d.category || 'System',
        timestamp: d.createdAt ? formatRelativeTime(d.createdAt) : d.timestamp || 'Just now',
        read: Boolean(d.read),
        pinned: Boolean(d.pinned),
        actionUrl: d.actionUrl || undefined
      }))
      .filter((n) => isNotificationCategoryEnabled(n.category, mergedSettings));

    return NextResponse.json({
      notifications,
      settings: mergedSettings,
      unreadCount: notifications.filter((n) => !n.read).length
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
