import type { Metadata } from 'next'
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'

export const metadata: Metadata = {
  title: 'Forgot your password?',
  description: 'Request a password reset link for your Talora Community account.',
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />
}
