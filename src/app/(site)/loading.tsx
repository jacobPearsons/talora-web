import { Container, Section, Skeleton } from '@/components/ui'

export default function SiteLoading() {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading page</span>

      <Section className="pb-12 pt-20 md:pb-16 md:pt-28">
        <Container>
          <div className="mx-auto max-w-4xl text-center">
            <Skeleton className="mx-auto h-3 w-32" />
            <Skeleton className="mx-auto mt-6 h-14 w-full max-w-3xl" />
            <Skeleton className="mx-auto mt-4 h-14 w-full max-w-2xl" />
            <Skeleton className="mx-auto mt-6 h-5 w-full max-w-xl" />
            <div className="mt-8 flex justify-center gap-3">
              <Skeleton className="h-12 w-36" />
              <Skeleton className="h-12 w-32" />
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Skeleton className="h-6 w-28 rounded-pill" />
              <Skeleton className="h-6 w-32 rounded-pill" />
              <Skeleton className="h-6 w-24 rounded-pill" />
            </div>
          </div>
        </Container>
      </Section>

      <Section className="bg-surface-2 py-16 md:py-24">
        <Container>
          <Skeleton className="h-8 w-56" />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="rounded-xl border border-hairline bg-surface-1 p-6"
              >
                <Skeleton className="h-10 w-10 rounded-lg" />
                <Skeleton className="mt-5 h-6 w-40" />
                <Skeleton className="mt-4 h-4 w-full" />
                <Skeleton className="mt-3 h-4 w-5/6" />
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="py-16 md:py-24">
        <Container>
          <div className="rounded-2xl border border-hairline bg-surface-2 p-8 lg:p-10">
            <div className="grid items-center gap-8 md:grid-cols-2">
              <div>
                <Skeleton className="h-8 w-52" />
                <Skeleton className="mt-5 h-4 w-full max-w-md" />
                <Skeleton className="mt-3 h-4 w-4/5" />
                <Skeleton className="mt-7 h-12 w-36" />
              </div>
              <Skeleton className="aspect-[4/3] w-full rounded-xl" />
            </div>
          </div>
        </Container>
      </Section>
    </div>
  )
}
