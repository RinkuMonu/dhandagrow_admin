import { getMongoDb } from '@/lib/mongo';

export type AdminNotificationType = 'info' | 'warning' | 'success' | 'alert';

export interface CreateAdminNotificationInput {
  title: string;
  message: string;
  type?: AdminNotificationType;
  category: string;
  actionUrl?: string;
}

export function formatRelativeTime(input?: Date | string | number | null): string {
  if (!input) return 'Just now';
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return 'Just now';

  const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min${diffMin === 1 ? '' : 's'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  return `${diffDay} days ago`;
}

export function isNotificationCategoryEnabled(
  category: string,
  settings?: Record<string, any> | null
): boolean {
  if (!settings) return true;
  const cat = String(category || '').toLowerCase();
  if (cat === 'billing' && settings.billingReceipts === false) return false;
  if (cat === 'security' && settings.securityBlock2FA === false) return false;
  if (cat === 'ai engine' && settings.criticalSpikePush === false) return false;
  if (cat === 'users' && settings.userAlerts === false) return false;
  if (cat === 'support' && settings.supportAlerts === false) return false;
  if (cat === 'leads' && settings.leadAlerts === false) return false;
  if (cat === 'blog' && settings.blogAlerts === false) return false;
  if (cat === 'campaigns' && settings.campaignAlerts === false) return false;
  return true;
}

export async function createAdminNotification(
  input: CreateAdminNotificationInput
): Promise<void> {
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) return;

    const settingsDoc = await mongoDb
      .collection('admin_notification_settings')
      .findOne({ key: 'default' });
    if (!isNotificationCategoryEnabled(input.category, settingsDoc?.settings)) {
      return;
    }

    const now = new Date();
    const id = `notif-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`;

    await mongoDb.collection('admin_notifications').insertOne({
      id,
      title: input.title,
      message: input.message,
      type: input.type || 'info',
      category: input.category,
      timestamp: 'Just now',
      read: false,
      pinned: false,
      actionUrl: input.actionUrl || undefined,
      createdAt: now
    });
  } catch (err) {
    console.error('Failed to create admin notification:', err);
  }
}
