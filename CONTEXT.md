# Talora Web — Agent Context Map (`CONTEXT.md`)

> **Token-Shortcircuit Index:** Read this file + `DESIGN.md` before scanning `src/`.

## 1. Stack & Token Entrypoints
- **Framework:** Next.js `16.4.6` (App Router, React `19.2.0`), Tailwind CSS `4.1.0`, Framer Motion `12.42.0`, Zod `4.4.0`, Vitest `4.1.0`
- **Design Tokens:** `../packages/tokens/tokens.css` → `src/app/globals.css` (`@theme inline`)
- **Theme Script & Fonts:** `src/app/layout.tsx` (`Fraunces`, `Inter`, `JetBrains_Mono`, `data-theme="light|dark"`)
- **Site Shell:** `src/app/(site)/layout.tsx` (`SiteHeader`, `SiteFooter`, `WatermarkOverlay`, `ScrollProgress`)

## 2. Public `(site)` Route Map
| Route | Page File | Primary Client Leaves | Tests |
|---|---|---|---|
| `/` | `src/app/(site)/page.tsx` | — | — |
| `/about` | `src/app/(site)/about/page.tsx` | — | — |
| `/admin` | `src/app/admin/page.tsx` | AdminPriorityQueue | `src/components/admin/__tests__/AdminPriorityQueue.test.tsx` |
| `/admin/analytics` | `src/app/admin/analytics/page.tsx` | — | — |
| `/admin/applications` | `src/app/admin/applications/page.tsx` | AdminCandidateDrawer, auth-provider, toast-provider | `src/lib/__tests__/auth-provider.test.tsx`, `src/lib/__tests__/toast-provider.test.tsx` |
| `/admin/articles` | `src/app/admin/articles/page.tsx` | auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/admin/audit` | `src/app/admin/audit/page.tsx` | AuditExportButton | `src/components/admin/__tests__/AuditExportButton.test.tsx` |
| `/admin/community` | `src/app/admin/community/page.tsx` | — | — |
| `/admin/community/moderation` | `src/app/admin/community/moderation/page.tsx` | auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/admin/employers` | `src/app/admin/employers/page.tsx` | EmployerFormModal, auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/admin/employers/[id]` | `src/app/admin/employers/[id]/page.tsx` | EmployerFormModal, VerificationChecklist, auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/admin/inquiries` | `src/app/admin/inquiries/page.tsx` | — | — |
| `/admin/jobs` | `src/app/admin/jobs/page.tsx` | auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/admin/jobs/[id]` | `src/app/admin/jobs/[id]/page.tsx` | — | — |
| `/admin/jobs/[id]/edit` | `src/app/admin/jobs/[id]/edit/page.tsx` | JobComposerForm | — |
| `/admin/jobs/new` | `src/app/admin/jobs/new/page.tsx` | JobComposerForm | — |
| `/admin/users` | `src/app/admin/users/page.tsx` | UserRoleModal, auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/blog` | `src/app/(site)/blog/page.tsx` | BlogExplorer | — |
| `/blog/[slug]` | `src/app/(site)/blog/[slug]/page.tsx` | ArticleShareButtons | `src/components/blog/__tests__/ArticleShareButtons.test.tsx` |
| `/community` | `src/app/(site)/community/page.tsx` | — | — |
| `/community/events` | `src/app/(site)/community/events/page.tsx` | EventCalendarView, auth-provider | `src/components/community/__tests__/EventCalendarView.test.tsx`, `src/lib/__tests__/auth-provider.test.tsx` |
| `/community/events/[slug]` | `src/app/(site)/community/events/[slug]/page.tsx` | auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/community/forum` | `src/app/(site)/community/forum/page.tsx` | CreateThreadModal, auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/community/forum/thread` | `src/app/(site)/community/forum/thread/page.tsx` | — | — |
| `/community/forum/thread/[slug]` | `src/app/(site)/community/forum/thread/[slug]/page.tsx` | ThreadQuoteReply, auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/community/members` | `src/app/(site)/community/members/page.tsx` | auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/community/members/[id]` | `src/app/(site)/community/members/[id]/page.tsx` | MentorshipRequestModal, auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/community/mentorship` | `src/app/(site)/community/mentorship/page.tsx` | auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/community/sponsorships` | `src/app/(site)/community/sponsorships/page.tsx` | SponsorshipInquiryDrawer | `src/components/community/__tests__/SponsorshipInquiryDrawer.test.tsx` |
| `/contact` | `src/app/(site)/contact/page.tsx` | ContactForm | `src/components/contact/__tests__/ContactForm.test.tsx` |
| `/dashboard` | `src/app/dashboard/page.tsx` | ProfileCompletenessCard, auth-provider | `src/components/dashboard/__tests__/ProfileCompletenessCard.test.tsx`, `src/lib/__tests__/auth-provider.test.tsx` |
| `/dashboard/alerts` | `src/app/dashboard/alerts/page.tsx` | — | — |
| `/dashboard/applications` | `src/app/dashboard/applications/page.tsx` | — | — |
| `/dashboard/mentorship` | `src/app/dashboard/mentorship/page.tsx` | auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/dashboard/notifications` | `src/app/dashboard/notifications/page.tsx` | NotificationCenter | `src/components/notifications/__tests__/NotificationCenter.test.tsx` |
| `/dashboard/profile` | `src/app/dashboard/profile/page.tsx` | PortfolioSection, ProfileCompletenessCard, PushNotificationToggle, auth-provider | `src/components/dashboard/__tests__/ProfileCompletenessCard.test.tsx`, `src/components/dashboard/__tests__/PushNotificationToggle.test.tsx`, `src/components/portfolio/__tests__/PortfolioSection.test.tsx`, `src/lib/__tests__/auth-provider.test.tsx` |
| `/dashboard/profile/resume` | `src/app/dashboard/profile/resume/page.tsx` | auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/dashboard/saved-jobs` | `src/app/dashboard/saved-jobs/page.tsx` | QuickApplyModal | `src/components/dashboard/__tests__/QuickApplyModal.test.tsx` |
| `/employer-portal` | `src/app/(site)/employer-portal/page.tsx` | — | — |
| `/employer-portal/analytics` | `src/app/(site)/employer-portal/analytics/page.tsx` | auth-provider | `src/lib/__tests__/auth-provider.test.tsx` |
| `/employer-portal/candidates` | `src/app/(site)/employer-portal/candidates/page.tsx` | CandidateScorecardDrawer, ScheduleInterviewModal, auth-provider, toast-provider | `src/components/employers/__tests__/CandidateScorecardDrawer.test.tsx`, `src/lib/__tests__/auth-provider.test.tsx`, `src/lib/__tests__/toast-provider.test.tsx` |
| `/employers` | `src/app/(site)/employers/page.tsx` | — | — |
| `/employers/contact` | `src/app/(site)/employers/contact/page.tsx` | EmployerInquiryForm | `src/components/employers/__tests__/EmployerInquiryForm.test.tsx` |
| `/forgot-password` | `src/app/(auth)/forgot-password/page.tsx` | ForgotPasswordForm | — |
| `/jobs` | `src/app/(site)/jobs/page.tsx` | JobFilters | `src/components/jobs/__tests__/JobFilters.test.tsx` |
| `/jobs/[slug]` | `src/app/(site)/jobs/[slug]/page.tsx` | ApplyForm, SaveJobButton | `src/components/jobs/__tests__/ApplyForm.test.tsx`, `src/components/jobs/__tests__/SaveJobButton.test.tsx` |
| `/login` | `src/app/(auth)/login/page.tsx` | LoginForm | — |
| `/offline` | `src/app/offline/page.tsx` | — | — |
| `/privacy` | `src/app/(site)/privacy/page.tsx` | OpenCookieSettingsButton | — |
| `/reset-password` | `src/app/(auth)/reset-password/page.tsx` | ResetPasswordForm | — |
| `/signup` | `src/app/(auth)/signup/page.tsx` | SignupForm | — |
| `/talent` | `src/app/(site)/talent/page.tsx` | — | — |
| `/talent/[username]` | `src/app/(site)/talent/[username]/page.tsx` | — | — |
| `/terms` | `src/app/(site)/terms/page.tsx` | — | — |

## 3. UI & Brand Primitives
- **Motion Primitives:** `src/components/ui/Reveal.tsx` (`Reveal`, `MotionStagger`, `MotionItem`, `ScrollProgress`)
- **Brand Watermark:** `src/components/brand/WatermarkOverlay.tsx` (exported via `src/components/brand/index.ts`)
- **UI Barrel:** `src/components/ui/index.ts` (`Button`, `ButtonLink`, `Card`, `Reveal`, `MotionStagger`, `MotionItem`, `ScrollProgress`, `focusRing`, `interactiveSurface`, `eyebrow`)
- **Applications API & Schema:** `src/features/applications/api.ts` (`applicationFormSchema`, `submitApplication`, `uploadResume`)

## 4. Verification Commands (Short-Circuit)
- **Typecheck:** `cd /home/jacobp/Desktop/Projecs/talora/web && bun run typecheck`
- **Lint:** `cd /home/jacobp/Desktop/Projecs/talora/web && bun run lint`
- **Targeted Vitest:** `cd /home/jacobp/Desktop/Projecs/talora/web && bunx vitest run <test-file>`

## 5. Known Gotchas & Conventions
- **Button test invariant:** `Button.test.tsx` checks `accent` variant does NOT contain `bg-accent-strong/90` and uses `focus-visible:ring-accent-strong` + `focus-visible:ring-offset-2` + `focus-visible:ring-offset-canvas`.
- **SiteFooter test invariant:** `SiteFooter.test.tsx` asserts links under `Jobs`, `Resources` (`Privacy`), and `Company` (`For Employers`, `Employer inquiry`).
- **Vitest IntersectionObserver:** `src/test/setup.ts` mocks `IntersectionObserver` as a no-op; `Reveal` renders children in DOM immediately at mount so RTL queries work reliably.
- **[2026-12-12] Invalid `text-accent-contrast` token:** `@theme inline` defines `text-canvas` (not `text-accent-contrast`). Pair `bg-accent-strong` with `text-canvas hover:bg-accent-strong-hover` (fixed in `src/app/(site)/employer-portal/analytics/page.tsx`).
- **[2026-12-12] Mobile Touch & Zoom Invariants:** Use `min-h-11` (`44px`) on interactive links/buttons, `text-base sm:text-[15px]` on inputs/textareas to prevent iOS Safari auto-zoom, and `overflow-x: clip` (never `hidden`) on `body` so sticky headers/TOCs keep working.
- **[2026-12-12] RSC Leaf Discipline:** Keep display-only components (`MemberCard`, `SkillMatchBadge`, `ApplicationStageTimeline`, `CandidateKanbanBoard` barrel) free of `'use client'` so they stream from Server Components cleanly.
- **[2026-12-12] Framer Motion Hydration Safety:** Never branch `useReducedMotion()` between `null`/`<div>` and `<motion.div>` on SSR vs first client paint (causes React #418 under `prefers-reduced-motion: reduce`). Gate client-only branches on `useSyncExternalStore` hydration (`Reveal.tsx`, `ScrollProgress`, `<MotionProvider>`).
- **[2026-12-14] Dialog Backdrops & Portal Exceptions:** Use native `<button type="button" tabIndex={-1} aria-label="Close ...">` for clickable modal/drawer backdrops (`2.1.1-native-interactive` compliant). Accepted static-analyzer exceptions: mutually exclusive auth-gate `<h1>` branches in `employer-portal/analytics` & `candidates`, and client-side `useAuth()` pages under `(site)/community/*`, `employer-portal/*`, `dashboard/*`, and `admin/*`.
- **[2026-12-15] Gate D Visual QA (prod build):** Patched `ui-orchestrator/scripts/visual-qa-loop.mjs` (both `~/.agents` and `~/.gemini` copies + `/tmp/opencode/qa` runner) to reset focus/scroll before the axe pass (prevents the expanded skip-link from being measured as a target-size violation) and to keep existing sr-only/intentional-clamp/label-target suppressions. Full public-route sweep (22 routes × 4 viewports × light/dark, reduced motion) on `next start` reported `0` axe/contrast/overflow/clipped/focus errors; remaining warnings were house-rule target-size only (<44px but >=24px). Two isolated CLS spikes were observed once (`/community/mentorship` 375 light, `/employer-portal/analytics` 1920 dark) but did not reproduce on repeated probes/reruns (0.000) — treat as load-timing flake, recheck if seen again.
- **[2026-12-15] A11y fixes applied:** `TaloraLogo` keeps `min-h-11` tap target; `Breadcrumbs` links use `inline-flex min-h-11 items-center`; contact email/chips/ApplyForm consent checkbox sized to 44px; homepage verification-standards link uses `text-accent-strong-hover` for contrast. Employer-portal analytics/candidates auth-loading skeleton now matches signed-out card geometry to avoid auth-resolve layout shift.
