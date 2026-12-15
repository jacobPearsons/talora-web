import type { ReactNode } from 'react'
import { BrandPreloader } from '@/components/aceternity'
import { WatermarkOverlay } from '@/components/brand/WatermarkOverlay'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { MotionProvider, ScrollProgress } from '@/components/ui/Reveal'

export default function SiteLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <MotionProvider>
      <BrandPreloader />
      <div className="relative flex min-h-screen flex-col">
        <ScrollProgress />
        <WatermarkOverlay />
        <div className="relative z-10 flex min-h-screen flex-col">
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="flex-1 scroll-mt-24 outline-none">
            {children}
          </main>
          <SiteFooter />
        </div>
      </div>
    </MotionProvider>
  )
}
