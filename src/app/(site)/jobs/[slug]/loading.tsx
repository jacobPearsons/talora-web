import { Container, Section, Skeleton } from '@/components/ui'

export default function JobDetailLoading() {
  return (
    <>
      <Section className="pb-8 pt-20 md:pb-10 md:pt-28">
        <Container>
          <div aria-busy="true" aria-live="polite">
            <span className="sr-only">Loading job details</span>

            <Skeleton className="h-4 w-28" />

            <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0 flex-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="mt-4 h-12 w-full max-w-xl" />
                <div className="mt-4 flex items-center gap-3">
                  <Skeleton className="h-10 w-10" />
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-5 w-28 rounded-pill" />
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-5 w-20 rounded-pill" />
                  <Skeleton className="h-5 w-24 rounded-pill" />
                </div>
                <Skeleton className="mt-4 h-6 w-48" />
              </div>
              <div className="flex w-full flex-col gap-3 sm:flex-row md:w-56 md:flex-col">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-11 w-full" />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <Skeleton className="h-5 w-16 rounded-pill" />
              <Skeleton className="h-5 w-20 rounded-pill" />
              <Skeleton className="h-5 w-14 rounded-pill" />
            </div>
          </div>
        </Container>
      </Section>

      <Section className="pt-0">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-10">
              <div>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="mt-5 h-4 w-full" />
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-3 h-4 w-5/6" />
                <Skeleton className="mt-3 h-4 w-2/3" />
              </div>
              <div>
                <Skeleton className="h-8 w-52" />
                <Skeleton className="mt-5 h-4 w-full" />
                <Skeleton className="mt-3 h-4 w-4/5" />
                <Skeleton className="mt-3 h-4 w-3/4" />
              </div>
              <div>
                <Skeleton className="h-8 w-40" />
                <Skeleton className="mt-5 h-4 w-full" />
                <Skeleton className="mt-3 h-4 w-5/6" />
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-lg border border-hairline bg-surface-1 p-6">
                <Skeleton className="h-6 w-28" />
                <div className="mt-5 space-y-4">
                  <div>
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="mt-2 h-4 w-32" />
                  </div>
                  <div>
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="mt-2 h-4 w-24" />
                  </div>
                  <div>
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="mt-2 h-4 w-24" />
                  </div>
                  <div>
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="mt-2 h-4 w-36" />
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-hairline bg-surface-1 p-6">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-5/6" />
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <Section className="pt-0">
        <Container>
          <div className="mx-auto max-w-3xl">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-4 h-9 w-64" />
            <Skeleton className="mt-4 h-4 w-full max-w-lg" />
            <div className="mt-8 rounded-lg border border-hairline bg-surface-1 p-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
              <Skeleton className="mt-5 h-16 w-full" />
              <Skeleton className="mt-5 h-16 w-full" />
              <Skeleton className="mt-5 h-40 w-full" />
              <Skeleton className="mt-5 h-12 w-40" />
            </div>
          </div>
        </Container>
      </Section>
    </>
  )
}
