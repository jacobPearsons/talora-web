import type { Metadata } from 'next'
import { NotificationCenter } from '@/components/notifications/NotificationCenter'

export const metadata: Metadata = {
  title: 'Notification Engine | Talora Community',
  description:
    'Manage real-time application updates, verified job alerts, push notifications, and quiet hours.',
}

export default function DashboardNotificationsPage() {
  return <NotificationCenter />
}
