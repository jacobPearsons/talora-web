import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { DashboardShell } from '@/components/layout/DashboardShell'

export const metadata: Metadata = {
  title: 'Dashboard | Talora Community',
  description: 'Manage your job applications, saved roles, alerts, and seeker profile.',
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>
}
