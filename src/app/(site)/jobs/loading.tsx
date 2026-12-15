import { Container, Section, Skeleton } from '@/components/ui'
import { JobCardSkeleton } from '@/components/jobs/JobCardSkeleton'

export default function JobsLoading() {
  return (
    <>
      <Section className="pb-8 pt-20 md:pb-10 md:pt-28">
        <Container>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-5 h-12 w-full max-w-xl" />
          <Skeleton className="mt-4 h-5 w-full max-w-lg" />
        </Container>
      </Section>

      <Section className="pt-0">
        <Container>
          <div aria-busy="true" aria-live="polite">
            <span className="sr-only">Loading jobs</span>
            <div className="rounded-lg border border-hairline bg-surface-1 p-4 md:p-5">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
                <Skeleton className="h-11 xl:col-span-2" />
                <Skeleton className="h-11" />
                <Skeleton className="h-11" />
                <Skeleton className="h-11" />
                <Skeleton className="h-11" />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <Skeleton className="h-11 w-36" />
                <Skeleton className="h-11 w-28" />
              </div>
            </div>

            <div className="mt-10 flex items-end justify-between gap-4">
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-3 w-20" />
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <JobCardSkeleton key={index} />
              ))}
            </div>
          </div>
        </Container>
      </Section>
    </>
  )
}
