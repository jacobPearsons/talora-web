import type { Metadata } from 'next'
import { SignupForm } from '@/components/auth/SignupForm'

export const metadata: Metadata = {
  title: 'Create a seeker account',
  description: 'Create a Talora Community seeker account to save jobs and track applications.',
}

interface SignupPageProps {
  searchParams: Promise<{ next?: string | string[] }>
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { next } = await searchParams
  return <SignupForm next={Array.isArray(next) ? next[0] : next} />
}
