import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'
import { CommunityGate } from '@/components/community/CommunityGate'
import { CommunityHeader } from '@/components/community/CommunityHeader'
import { CommunityNav } from '@/components/community/CommunityNav'

export const metadata: Metadata = {
  title: 'Talora Community | Curated Talent Network',
  description:
    'Curated discussions, member directory, mentorship, and virtual gatherings for verified talent',
}

export default function CommunityLayout({ children }: { children: ReactNode }) {
  return (
    <div className="py-8 md:py-12">
      <Container>
        <CommunityHeader />

        <CommunityGate>
          <CommunityNav />
          <div>{children}</div>
        </CommunityGate>
      </Container>
    </div>
  )
}
