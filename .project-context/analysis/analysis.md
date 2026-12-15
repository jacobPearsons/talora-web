# Tailwind v4 + RSC analysis

Findings: 35 error / 40 warn / 198 info

## 1. Tokens and WCAG contrast

CSS: src/app/globals.css | @theme inline: True | @custom-variant dark: True | reduced-motion: True | prefers-contrast: True

**light** palette: `--color-hairline` #8c8478, `--talora-hairline` #8c8478

**dark** palette: `--color-hairline` #7e776d, `--talora-hairline` #7e776d

## 2. Server vs client

Server components: 70 | Client components: 92 | Client ratio: 0.57

- client: `src/app/(site)/community/events/[slug]/page.tsx`
- client: `src/app/(site)/community/events/page.tsx`
- client: `src/app/(site)/community/forum/page.tsx`
- client: `src/app/(site)/community/forum/thread/[slug]/page.tsx`
- client: `src/app/(site)/community/members/[id]/page.tsx`
- client: `src/app/(site)/community/members/page.tsx`
- client: `src/app/(site)/community/mentorship/page.tsx`
- client: `src/app/(site)/community/sponsorships/page.tsx`
- client: `src/app/(site)/employer-portal/analytics/page.tsx`
- client: `src/app/(site)/employer-portal/candidates/page.tsx`
- client: `src/app/(site)/error.tsx`
- client: `src/app/(site)/jobs/error.tsx`
- client: `src/app/admin/analytics/page.tsx`
- client: `src/app/admin/applications/page.tsx`
- client: `src/app/admin/articles/page.tsx`
- client: `src/app/admin/audit/page.tsx`
- client: `src/app/admin/community/moderation/page.tsx`
- client: `src/app/admin/employers/[id]/page.tsx`
- client: `src/app/admin/employers/page.tsx`
- client: `src/app/admin/inquiries/page.tsx`
- client: `src/app/admin/jobs/[id]/edit/page.tsx`
- client: `src/app/admin/jobs/new/page.tsx`
- client: `src/app/admin/jobs/page.tsx`
- client: `src/app/admin/page.tsx`
- client: `src/app/admin/users/page.tsx`
- client: `src/app/dashboard/alerts/page.tsx`
- client: `src/app/dashboard/applications/page.tsx`
- client: `src/app/dashboard/mentorship/page.tsx`
- client: `src/app/dashboard/page.tsx`
- client: `src/app/dashboard/profile/page.tsx`
- client: `src/app/dashboard/profile/resume/page.tsx`
- client: `src/app/dashboard/saved-jobs/page.tsx`
- client: `src/app/error.tsx`
- client: `src/app/global-error.tsx`
- client: `src/components/admin/AdminCandidateDrawer.tsx`
- client: `src/components/admin/AdminPriorityQueue.tsx`
- client: `src/components/admin/AdminShell.tsx`
- client: `src/components/admin/AuditExportButton.tsx`
- client: `src/components/admin/ConvertToEmployerModal.tsx`
- client: `src/components/admin/DeclineEmployerModal.tsx`
- client: `src/components/admin/EmployerFormModal.tsx`
- client: `src/components/admin/InquiryDetailDrawer.tsx`
- client: `src/components/admin/JobComposerForm.tsx`
- client: `src/components/admin/JobComposerPreview.tsx`
- client: `src/components/admin/StaffNotesList.tsx`
- client: `src/components/admin/UserRoleModal.tsx`
- client: `src/components/admin/VerificationChecklist.tsx`
- client: `src/components/auth/ForgotPasswordForm.tsx`
- client: `src/components/auth/LoginForm.tsx`
- client: `src/components/auth/ResetPasswordForm.tsx`
- client: `src/components/auth/SignupForm.tsx`
- client: `src/components/blog/ArticleShareButtons.tsx`
- client: `src/components/blog/BlogExplorer.tsx`
- client: `src/components/brand/WatermarkOverlay.tsx`
- client: `src/components/community/CommunityGate.tsx`
- client: `src/components/community/CommunityHeader.tsx`
- client: `src/components/community/CommunityNav.tsx`
- client: `src/components/community/CreateEventModal.tsx`
- client: `src/components/community/CreateThreadModal.tsx`
- client: `src/components/community/EventCalendarView.tsx`
- client: `src/components/community/MentorshipRequestModal.tsx`
- client: `src/components/community/ReportContentModal.tsx`
- client: `src/components/community/SponsorshipInquiryDrawer.tsx`
- client: `src/components/community/ThreadQuoteReply.tsx`
- client: `src/components/contact/ContactForm.tsx`
- client: `src/components/dashboard/ProfileCompletenessCard.tsx`
- client: `src/components/dashboard/PushNotificationToggle.tsx`
- client: `src/components/dashboard/QuickApplyModal.tsx`
- client: `src/components/employers/CandidateDetailDrawer.tsx`
- client: `src/components/employers/CandidateScorecardDrawer.tsx`
- client: `src/components/employers/EmployerInquiryForm.tsx`
- client: `src/components/employers/KanbanCandidateBoard.tsx`
- client: `src/components/employers/ScheduleInterviewModal.tsx`
- client: `src/components/jobs/ApplyForm.tsx`
- client: `src/components/jobs/JobFilters.tsx`
- client: `src/components/jobs/SaveJobButton.tsx`
- client: `src/components/layout/DashboardShell.tsx`
- client: `src/components/layout/SiteHeader.tsx`
- client: `src/components/notifications/NotificationBell.tsx`
- client: `src/components/portfolio/PortfolioSection.tsx`
- client: `src/components/portfolio/ProjectGalleryEditor.tsx`
- client: `src/components/ui/Button.tsx`
- client: `src/components/ui/Dialog.tsx`
- client: `src/components/ui/Drawer.tsx`
- client: `src/components/ui/Reveal.tsx`
- client: `src/components/ui/SafeImage.tsx`
- client: `src/components/ui/ThemeToggle.tsx`
- client: `src/lib/auth-provider.tsx`
- client: `src/lib/notifications-provider.tsx`
- client: `src/lib/query-provider.tsx`
- client: `src/lib/theme-provider.tsx`
- client: `src/lib/toast-provider.tsx`

| Route file | Client? | Files shipped to client |
|---|---|---|
| `src/app/(auth)/forgot-password/page.tsx` | False | 12 |
| `src/app/(auth)/layout.tsx` | False | 2 |
| `src/app/(auth)/login/page.tsx` | False | 14 |
| `src/app/(auth)/reset-password/page.tsx` | False | 12 |
| `src/app/(auth)/signup/page.tsx` | False | 14 |
| `src/app/(site)/about/page.tsx` | False | 10 |
| `src/app/(site)/blog/[slug]/page.tsx` | False | 11 |
| `src/app/(site)/blog/page.tsx` | False | 24 |
| `src/app/(site)/community/events/[slug]/page.tsx` | True | 30 |
| `src/app/(site)/community/events/page.tsx` | True | 33 |
| `src/app/(site)/community/forum/page.tsx` | True | 31 |
| `src/app/(site)/community/forum/thread/[slug]/page.tsx` | True | 32 |
| `src/app/(site)/community/forum/thread/page.tsx` | False | 0 |
| `src/app/(site)/community/layout.tsx` | False | 29 |
| `src/app/(site)/community/members/[id]/page.tsx` | True | 31 |
| `src/app/(site)/community/members/page.tsx` | True | 31 |
| `src/app/(site)/community/mentorship/page.tsx` | True | 32 |
| `src/app/(site)/community/page.tsx` | False | 10 |
| `src/app/(site)/community/sponsorships/page.tsx` | True | 28 |
| `src/app/(site)/contact/page.tsx` | False | 26 |
| `src/app/(site)/employer-portal/analytics/page.tsx` | True | 30 |
| `src/app/(site)/employer-portal/candidates/page.tsx` | True | 36 |
| `src/app/(site)/employer-portal/page.tsx` | False | 0 |
| `src/app/(site)/employers/contact/page.tsx` | False | 26 |
| `src/app/(site)/employers/page.tsx` | False | 10 |
| `src/app/(site)/jobs/[slug]/page.tsx` | False | 30 |
| `src/app/(site)/jobs/page.tsx` | False | 15 |
| `src/app/(site)/layout.tsx` | False | 17 |
| `src/app/(site)/page.tsx` | False | 10 |
| `src/app/(site)/privacy/page.tsx` | False | 10 |
| `src/app/(site)/talent/[username]/page.tsx` | False | 10 |
| `src/app/(site)/talent/page.tsx` | False | 0 |
| `src/app/(site)/terms/page.tsx` | False | 10 |
| `src/app/admin/analytics/page.tsx` | True | 27 |
| `src/app/admin/applications/page.tsx` | True | 33 |
| `src/app/admin/articles/page.tsx` | True | 30 |
| `src/app/admin/audit/page.tsx` | True | 28 |
| `src/app/admin/community/moderation/page.tsx` | True | 30 |
| `src/app/admin/community/page.tsx` | False | 0 |
| `src/app/admin/employers/[id]/page.tsx` | True | 34 |
| `src/app/admin/employers/page.tsx` | True | 32 |
| `src/app/admin/inquiries/page.tsx` | True | 34 |
| `src/app/admin/jobs/[id]/edit/page.tsx` | True | 32 |
| `src/app/admin/jobs/[id]/page.tsx` | False | 0 |
| `src/app/admin/jobs/new/page.tsx` | True | 32 |
| `src/app/admin/jobs/page.tsx` | True | 30 |
| `src/app/admin/layout.tsx` | False | 29 |
| `src/app/admin/page.tsx` | True | 29 |
| `src/app/admin/users/page.tsx` | True | 31 |
| `src/app/dashboard/alerts/page.tsx` | True | 26 |
| `src/app/dashboard/applications/page.tsx` | True | 28 |
| `src/app/dashboard/layout.tsx` | False | 31 |
| `src/app/dashboard/mentorship/page.tsx` | True | 29 |
| `src/app/dashboard/page.tsx` | True | 32 |
| `src/app/dashboard/profile/page.tsx` | True | 36 |
| `src/app/dashboard/profile/resume/page.tsx` | True | 29 |
| `src/app/dashboard/saved-jobs/page.tsx` | True | 30 |
| `src/app/layout.tsx` | False | 10 |
| `src/app/offline/page.tsx` | False | 10 |

## 3. Findings and fixes

- **error** `rsc-route-client` src/app/(site)/community/events/[slug]/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/(site)/community/events/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/(site)/community/forum/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/(site)/community/forum/thread/[slug]/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/(site)/community/members/[id]/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/(site)/community/members/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/(site)/community/mentorship/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/(site)/community/sponsorships/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/(site)/employer-portal/analytics/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/(site)/employer-portal/candidates/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/analytics/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/applications/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `2.1.1-native-interactive` src/app/admin/applications/page.tsx:424 - <div> has onClick. Fix: Use <button type="button"> or <Link>/<a href>.
- **error** `rsc-route-client` src/app/admin/articles/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/audit/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/community/moderation/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/employers/[id]/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/employers/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/inquiries/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/jobs/[id]/edit/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/jobs/new/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/jobs/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/admin/users/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/dashboard/alerts/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/dashboard/applications/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/dashboard/mentorship/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/dashboard/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/dashboard/profile/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/dashboard/profile/resume/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `rsc-route-client` src/app/dashboard/saved-jobs/page.tsx:1 - Route page is a Client Component. Fix: Keep pages/layouts as Server Components; move interactive parts into small leaf client components.
- **error** `2.1.1-native-interactive` src/components/community/SponsorshipInquiryDrawer.tsx:90 - <div> has onClick. Fix: Use <button type="button"> or <Link>/<a href>.
- **error** `2.1.1-native-interactive` src/components/dashboard/QuickApplyModal.tsx:69 - <div> has onClick. Fix: Use <button type="button"> or <Link>/<a href>.
- **error** `2.1.1-native-interactive` src/components/employers/CandidateScorecardDrawer.tsx:51 - <div> has onClick. Fix: Use <button type="button"> or <Link>/<a href>.
- **error** `2.1.1-native-interactive` src/components/employers/ScheduleInterviewModal.tsx:95 - <div> has onClick. Fix: Use <button type="button"> or <Link>/<a href>.
- **warn** `rsc-large-client-subtree` src/app/(site)/blog/page.tsx:1 - 24 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/community/events/[slug]/page.tsx:1 - 30 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/community/events/page.tsx:1 - 33 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/community/forum/page.tsx:1 - 31 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/community/forum/thread/[slug]/page.tsx:1 - 32 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/community/layout.tsx:1 - 29 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/community/members/[id]/page.tsx:1 - 31 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/community/members/page.tsx:1 - 31 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/community/mentorship/page.tsx:1 - 32 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/community/sponsorships/page.tsx:1 - 28 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/contact/page.tsx:1 - 26 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `2.1.3-h1` src/app/(site)/employer-portal/analytics/page.tsx:1 - 3 <h1> elements in one route. Fix: Keep exactly one <h1> per route.
- **warn** `rsc-large-client-subtree` src/app/(site)/employer-portal/analytics/page.tsx:1 - 30 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `2.1.3-h1` src/app/(site)/employer-portal/candidates/page.tsx:1 - 3 <h1> elements in one route. Fix: Keep exactly one <h1> per route.
- **warn** `rsc-large-client-subtree` src/app/(site)/employer-portal/candidates/page.tsx:1 - 36 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/employers/contact/page.tsx:1 - 26 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/jobs/[slug]/page.tsx:1 - 30 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/(site)/layout.tsx:1 - 17 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/analytics/page.tsx:1 - 27 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/applications/page.tsx:1 - 33 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/articles/page.tsx:1 - 30 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/audit/page.tsx:1 - 28 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/community/moderation/page.tsx:1 - 30 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/employers/[id]/page.tsx:1 - 34 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/employers/page.tsx:1 - 32 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/inquiries/page.tsx:1 - 34 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/jobs/[id]/edit/page.tsx:1 - 32 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/jobs/new/page.tsx:1 - 32 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/jobs/page.tsx:1 - 30 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/layout.tsx:1 - 29 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/page.tsx:1 - 29 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/admin/users/page.tsx:1 - 31 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/dashboard/alerts/page.tsx:1 - 26 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/dashboard/applications/page.tsx:1 - 28 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/dashboard/layout.tsx:1 - 31 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/dashboard/mentorship/page.tsx:1 - 29 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/dashboard/page.tsx:1 - 32 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/dashboard/profile/page.tsx:1 - 36 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/dashboard/profile/resume/page.tsx:1 - 29 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **warn** `rsc-large-client-subtree` src/app/dashboard/saved-jobs/page.tsx:1 - 30 files ship to the client below this route. Fix: Push "use client" down to leaf components and pass server-rendered children as props.
- **info** `2.1.3-h1` src/app/(auth)/forgot-password/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.1.3-h1` src/app/(auth)/login/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.1.3-h1` src/app/(auth)/reset-password/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.1.3-h1` src/app/(auth)/signup/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/(site)/blog/[slug]/page.tsx:91 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/blog/[slug]/page.tsx:203 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/blog/page.tsx:64 - <EmptyState> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/blog/page.tsx:69 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/events/[slug]/page.tsx:124 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/events/[slug]/page.tsx:155 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/events/[slug]/page.tsx:232 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/events/[slug]/page.tsx:261 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/(site)/community/events/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/events/page.tsx:56 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/events/page.tsx:70 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/events/page.tsx:93 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/events/page.tsx:109 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/(site)/community/forum/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/forum/page.tsx:176 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/forum/thread/[slug]/page.tsx:130 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/forum/thread/[slug]/page.tsx:160 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/forum/thread/[slug]/page.tsx:207 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/forum/thread/[slug]/page.tsx:315 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/forum/thread/[slug]/page.tsx:374 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/(site)/community/forum/thread/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/members/[id]/page.tsx:141 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/members/[id]/page.tsx:244 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/members/[id]/page.tsx:285 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/members/[id]/page.tsx:296 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/members/[id]/page.tsx:307 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/members/[id]/page.tsx:386 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/members/[id]/page.tsx:462 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/members/[id]/page.tsx:473 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/(site)/community/members/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.1.3-h1` src/app/(site)/community/mentorship/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/mentorship/page.tsx:268 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/mentorship/page.tsx:276 - <ChevronDown> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/mentorship/page.tsx:384 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/mentorship/page.tsx:409 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/mentorship/page.tsx:485 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/mentorship/page.tsx:590 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/mentorship/page.tsx:601 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/mentorship/page.tsx:612 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/mentorship/page.tsx:629 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/mentorship/page.tsx:652 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/(site)/community/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.1.3-h1` src/app/(site)/community/sponsorships/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/sponsorships/page.tsx:217 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/sponsorships/page.tsx:285 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/community/sponsorships/page.tsx:341 - <tr> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employer-portal/analytics/page.tsx:48 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employer-portal/analytics/page.tsx:73 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employer-portal/analytics/page.tsx:119 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employer-portal/analytics/page.tsx:134 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employer-portal/analytics/page.tsx:137 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employer-portal/candidates/page.tsx:151 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employer-portal/candidates/page.tsx:187 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employer-portal/candidates/page.tsx:193 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employer-portal/candidates/page.tsx:293 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employer-portal/candidates/page.tsx:304 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employer-portal/candidates/page.tsx:401 - <tr> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/(site)/employer-portal/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/(site)/employers/contact/page.tsx:20 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employers/page.tsx:174 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employers/page.tsx:283 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employers/page.tsx:329 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/employers/page.tsx:368 - <details> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/jobs/error.tsx:27 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/page.tsx:270 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/page.tsx:347 - <h3> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/page.tsx:500 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/page.tsx:506 - <span> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/page.tsx:509 - <h3> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/(site)/privacy/page.tsx:56 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/(site)/talent/[username]/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.1.3-h1` src/app/(site)/talent/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/(site)/terms/page.tsx:56 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/analytics/page.tsx:52 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/analytics/page.tsx:99 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/applications/page.tsx:153 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/applications/page.tsx:288 - <tr> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/applications/page.tsx:424 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/applications/page.tsx:471 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/articles/page.tsx:108 - <tr> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/audit/page.tsx:112 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/audit/page.tsx:210 - <tr> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/community/moderation/page.tsx:71 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/community/moderation/page.tsx:85 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/community/moderation/page.tsx:191 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/admin/community/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/admin/employers/page.tsx:108 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/employers/page.tsx:208 - <tr> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/inquiries/page.tsx:95 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/inquiries/page.tsx:223 - <tr> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/admin/jobs/[id]/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/admin/jobs/page.tsx:163 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/jobs/page.tsx:269 - <tr> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/page.tsx:310 - <tr> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/users/page.tsx:98 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/admin/users/page.tsx:185 - <tr> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/dashboard/alerts/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.1.3-h1` src/app/dashboard/applications/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/dashboard/applications/page.tsx:128 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/applications/page.tsx:164 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/applications/page.tsx:229 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/applications/page.tsx:249 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/mentorship/page.tsx:174 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/mentorship/page.tsx:194 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/mentorship/page.tsx:214 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/mentorship/page.tsx:262 - <EmptyState> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/mentorship/page.tsx:267 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/mentorship/page.tsx:307 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/mentorship/page.tsx:397 - <EmptyState> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/mentorship/page.tsx:402 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/dashboard/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/dashboard/page.tsx:240 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/page.tsx:246 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/page.tsx:266 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/dashboard/profile/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/dashboard/profile/resume/page.tsx:60 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/profile/resume/page.tsx:78 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.1.3-h1` src/app/dashboard/saved-jobs/page.tsx:1 - No <h1> in this page file (may live in an imported component). Fix: Confirm the route has exactly one <h1>.
- **info** `2.2.4-motion-reduce` src/app/dashboard/saved-jobs/page.tsx:93 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/saved-jobs/page.tsx:169 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/dashboard/saved-jobs/page.tsx:216 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/app/offline/page.tsx:21 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/AdminCandidateDrawer.tsx:112 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/AdminShell.tsx:226 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/InquiryDetailDrawer.tsx:279 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/JobComposerForm.tsx:240 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/JobComposerForm.tsx:254 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/JobComposerForm.tsx:586 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/JobComposerForm.tsx:603 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/JobComposerPreview.tsx:122 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/JobComposerPreview.tsx:135 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/JobComposerPreview.tsx:153 - <Card> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/StatCard.tsx:21 - <Card> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/UserRoleModal.tsx:131 - <label> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/VerificationChecklist.tsx:276 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/admin/VerificationChecklist.tsx:382 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/analytics/MetricCard.tsx:16 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/blog/BlogExplorer.tsx:99 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/blog/BlogExplorer.tsx:123 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/blog/BlogExplorer.tsx:168 - <Image> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/blog/BlogExplorer.tsx:192 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/CommunityNav.tsx:32 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/EventCalendarView.tsx:127 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/EventCalendarView.tsx:135 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/EventCalendarView.tsx:169 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/EventCalendarView.tsx:198 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/EventCard.tsx:99 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/MemberCard.tsx:99 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/MemberCard.tsx:110 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/MemberCard.tsx:121 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/MemberCard.tsx:133 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/SponsorshipInquiryDrawer.tsx:90 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/SponsorshipInquiryDrawer.tsx:117 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/SponsorshipInquiryDrawer.tsx:228 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/community/ThreadQuoteReply.tsx:39 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/contact/ContactForm.tsx:145 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/dashboard/ApplicationStageTimeline.tsx:80 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/dashboard/ProfileCompletenessCard.tsx:159 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/dashboard/PushNotificationToggle.tsx:100 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/dashboard/PushNotificationToggle.tsx:111 - <span> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/employers/CandidateDetailDrawer.tsx:153 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/employers/CandidateScorecardDrawer.tsx:51 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/employers/CandidateScorecardDrawer.tsx:215 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/employers/KanbanCandidateBoard.tsx:105 - <span> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/employers/ScheduleInterviewModal.tsx:95 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/employers/ScheduleInterviewModal.tsx:214 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/jobs/ApplyForm.tsx:385 - <fieldset> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/jobs/JobCard.tsx:78 - <h3> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/jobs/JobCardSkeleton.tsx:3 - <div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/jobs/JobFilters.tsx:344 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/layout/DashboardShell.tsx:134 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/layout/SiteHeader.tsx:87 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/layout/SiteHeader.tsx:108 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/layout/SiteHeader.tsx:118 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/layout/SiteHeader.tsx:141 - <motion.div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/layout/SiteHeader.tsx:156 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/notifications/NotificationBell.tsx:47 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/portfolio/PortfolioSection.tsx:212 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/portfolio/PortfolioSection.tsx:256 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/portfolio/ProjectGalleryEditor.tsx:521 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/talent/TalentProfileView.tsx:78 - <a> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/talent/TalentProfileView.tsx:118 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Breadcrumbs.tsx:45 - <Link> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Button.tsx:47 - <motion.button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Button.tsx:57 - <Loader2> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Dialog.tsx:49 - <motion.div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Dialog.tsx:61 - <motion.div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Dialog.tsx:90 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Drawer.tsx:44 - <motion.div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Drawer.tsx:56 - <motion.div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Drawer.tsx:85 - <button> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Reveal.tsx:49 - <motion.div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Reveal.tsx:84 - <motion.div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
- **info** `2.2.4-motion-reduce` src/components/ui/Reveal.tsx:115 - <motion.div> animates without a motion-reduce: variant. Fix: Add motion-reduce:transform-none motion-reduce:transition-none.
