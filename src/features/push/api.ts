import { apiPost } from '@/lib/api/client'

export async function registerPushSubscription(subscription: PushSubscription): Promise<void> {
  const json = subscription.toJSON()
  await apiPost('/notifications/push/subscribe', {
    endpoint: subscription.endpoint,
    keys: { p256dh: json.keys?.p256dh || '', auth: json.keys?.auth || '' },
  })
}

export async function removePushSubscription(subscription: PushSubscription): Promise<void> {
  await apiPost('/notifications/push/unsubscribe', { endpoint: subscription.endpoint })
}
