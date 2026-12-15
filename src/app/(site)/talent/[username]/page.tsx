import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TalentProfileView } from '@/components/talent/TalentProfileView'
import type { PublicTalentProfile } from '@/features/community/types'
import { ServerApiError, serverGet } from '@/lib/api/server'

export const revalidate = 300

const TALENT_REVALIDATE_SECONDS = 300

interface TalentProfilePageProps {
  params: Promise<{ username: string }>
}

function talentPath(username: string): string {
  return `/community/talent/${encodeURIComponent(username)}`
}

export async function generateMetadata({
  params,
}: TalentProfilePageProps): Promise<Metadata> {
  const { username } = await params

  try {
    const profile = await serverGet<PublicTalentProfile>(
      talentPath(username),
      TALENT_REVALIDATE_SECONDS,
    )
    const title = `${profile.name} · Talora Talent`
    const description =
      profile.headline ||
      profile.bio ||
      `View ${profile.name}'s verified talent profile on Talora.`

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'profile',
      },
    }
  } catch {
    return {
      title: 'Talent Profile · Talora',
      description: 'View verified talent profiles on Talora.',
    }
  }
}

async function getTalentProfile(username: string): Promise<PublicTalentProfile> {
  try {
    return await serverGet<PublicTalentProfile>(
      talentPath(username),
      TALENT_REVALIDATE_SECONDS,
    )
  } catch (error) {
    if (error instanceof ServerApiError && error.status === 404) {
      notFound()
    }
    throw error
  }
}

export default async function TalentProfilePage({
  params,
}: TalentProfilePageProps) {
  const { username } = await params
  const profile = await getTalentProfile(username)

  return <TalentProfileView profile={profile} />
}
