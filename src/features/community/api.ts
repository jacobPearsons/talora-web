import { apiGet, apiPatch, apiPost, apiPut } from '@/lib/api/client'
import type {
  CommunityEvent,
  CreateEventInput,
  CreateMentorshipRequestInput,
  CreatePostInput,
  CreateReportInput,
  CreateThreadInput,
  EndorseSkillInput,
  EventRsvp,
  ForumCategory,
  ForumPost,
  ForumReport,
  ForumThread,
  ListMembersParams,
  MemberProfile,
  MentorshipMatch,
  MentorUser,
  PublicTalentProfile,
  ResolveReportInput,
  RsvpEventInput,
  SkillEndorsement,
  UpdateMentorshipMatchInput,
  UpdateProfileInput,
} from './types'

export const communityMembersQueryKey = ['community', 'members'] as const
export const myCommunityProfileQueryKey = ['community', 'members', 'me'] as const
export const forumThreadsQueryKey = ['community', 'forum', 'threads'] as const
export const communityMentorsQueryKey = ['community', 'mentorship', 'mentors'] as const
export const myMentorshipMatchesQueryKey = ['community', 'mentorship', 'mine'] as const

export async function fetchCommunityMembers(
  params?: ListMembersParams,
): Promise<MemberProfile[]> {
  const searchParams = new URLSearchParams()
  if (params?.q) searchParams.set('q', params.q)
  if (params?.skill) searchParams.set('skill', params.skill)
  if (params?.availableForMentorship !== undefined) {
    searchParams.set('availableForMentorship', String(params.availableForMentorship))
  }
  if (params?.cursor) searchParams.set('cursor', params.cursor)
  if (params?.limit !== undefined) searchParams.set('limit', String(params.limit))

  const qs = searchParams.toString()
  const path = `/community/members${qs ? `?${qs}` : ''}`
  return apiGet<MemberProfile[]>(path)
}

export async function fetchMemberProfile(id: string): Promise<MemberProfile> {
  return apiGet<MemberProfile>(`/community/members/${encodeURIComponent(id)}`)
}

export async function fetchMyCommunityProfile(): Promise<MemberProfile | null> {
  return apiGet<MemberProfile | null>('/community/members/me/profile')
}

export async function updateMyCommunityProfile(
  input: UpdateProfileInput,
): Promise<MemberProfile> {
  return apiPut<MemberProfile>('/community/members/me/profile', input)
}

export async function fetchPublicTalentProfile(
  username: string,
): Promise<PublicTalentProfile> {
  return apiGet<PublicTalentProfile>(
    `/community/talent/${encodeURIComponent(username)}`,
  )
}

export async function endorseSkill(
  profileId: string,
  input: EndorseSkillInput,
): Promise<SkillEndorsement> {
  return apiPost<SkillEndorsement>(
    `/community/members/${encodeURIComponent(profileId)}/endorsements`,
    input,
  )
}

// --- Forum API ---
export async function fetchForumThreads(params?: {
  category?: ForumCategory
  q?: string
  cursor?: string
  limit?: number
}): Promise<ForumThread[]> {
  const searchParams = new URLSearchParams()
  if (params?.category) searchParams.set('category', params.category)
  if (params?.q) searchParams.set('q', params.q)
  if (params?.cursor) searchParams.set('cursor', params.cursor)
  if (params?.limit !== undefined) searchParams.set('limit', String(params.limit))

  const qs = searchParams.toString()
  return apiGet<ForumThread[]>(`/community/forum/threads${qs ? `?${qs}` : ''}`)
}

export async function fetchForumThreadBySlug(slug: string): Promise<ForumThread> {
  return apiGet<ForumThread>(`/community/forum/threads/${encodeURIComponent(slug)}`)
}

export async function createForumThread(input: CreateThreadInput): Promise<ForumThread> {
  return apiPost<ForumThread>('/community/forum/threads', input)
}

export async function createForumPost(
  threadId: string,
  input: CreatePostInput,
): Promise<ForumPost> {
  return apiPost<ForumPost>(`/community/forum/threads/${encodeURIComponent(threadId)}/posts`, input)
}

export async function reportForumContent(input: CreateReportInput): Promise<ForumReport> {
  return apiPost<ForumReport>('/community/forum/reports', input)
}

// --- Admin Moderation API ---
export async function fetchAdminCommunityReports(resolved = false): Promise<ForumReport[]> {
  return apiGet<ForumReport[]>(`/admin/community/reports?resolved=${resolved}`)
}

export async function resolveAdminCommunityReport(
  reportId: string,
  input: ResolveReportInput,
): Promise<ForumReport> {
  return apiPatch<ForumReport>(`/admin/community/reports/${encodeURIComponent(reportId)}`, input)
}

// --- Events & RSVP API ---
export async function fetchCommunityEvents(upcomingOnly = true): Promise<CommunityEvent[]> {
  return apiGet<CommunityEvent[]>(`/community/events?upcomingOnly=${upcomingOnly}`)
}

export async function fetchCommunityEventBySlug(slug: string): Promise<CommunityEvent> {
  return apiGet<CommunityEvent>(`/community/events/${encodeURIComponent(slug)}`)
}

export async function createCommunityEvent(input: CreateEventInput): Promise<CommunityEvent> {
  return apiPost<CommunityEvent>('/community/events', input)
}

export async function rsvpCommunityEvent(
  eventId: string,
  input: RsvpEventInput,
): Promise<EventRsvp> {
  return apiPost<EventRsvp>(`/community/events/${encodeURIComponent(eventId)}/rsvp`, input)
}

// --- Mentorship Hub & Matching API ---
export async function fetchMentors(params?: {
  q?: string
  skill?: string
  limit?: number
  cursor?: string
}): Promise<MentorUser[]> {
  const searchParams = new URLSearchParams()
  if (params?.q) searchParams.set('q', params.q)
  if (params?.skill) searchParams.set('skill', params.skill)
  if (params?.limit !== undefined) searchParams.set('limit', String(params.limit))
  if (params?.cursor) searchParams.set('cursor', params.cursor)

  const qs = searchParams.toString()
  const path = `/community/mentorship/mentors${qs ? `?${qs}` : ''}`
  return apiGet<MentorUser[]>(path)
}

export async function createMentorshipRequest(
  input: CreateMentorshipRequestInput,
): Promise<MentorshipMatch> {
  return apiPost<MentorshipMatch>('/community/mentorship/requests', input)
}

export async function fetchMyMentorshipMatches(): Promise<MentorshipMatch[]> {
  return apiGet<MentorshipMatch[]>('/community/mentorship/mine')
}

export async function updateMentorshipMatch(
  id: string,
  input: UpdateMentorshipMatchInput,
): Promise<MentorshipMatch> {
  return apiPatch<MentorshipMatch>(
    `/community/mentorship/matches/${encodeURIComponent(id)}`,
    input,
  )
}

