export interface MemberUserSummary {
  id: string
  username?: string | null
  name: string
  avatarUrl?: string | null
  headline?: string | null
  location?: string | null
}

export interface MemberActivityStats {
  forumContributions: number
  eventsAttended: number
  mentorshipSessions: number
}

export interface PortfolioProject {
  id?: string
  title: string
  description?: string
  url?: string
  repoUrl?: string
  imageUrl?: string
  tags?: string[]
  featured?: boolean
}

export interface MemberProfile {
  id: string
  userId: string
  user?: MemberUserSummary
  name?: string
  isPublic: boolean
  headline?: string | null
  bio?: string | null
  location?: string | null
  githubUrl?: string | null
  linkedinUrl?: string | null
  websiteUrl?: string | null
  skills: string[]
  projects?: PortfolioProject[]
  availableForMentorship: boolean
  endorsementsSummary?: SkillEndorsementGroup[]
  activityStats?: MemberActivityStats
  createdAt?: string
  updatedAt?: string
}

export interface UpdateProfileInput {
  isPublic?: boolean
  headline?: string | null
  bio?: string | null
  location?: string | null
  githubUrl?: string | null
  linkedinUrl?: string | null
  websiteUrl?: string | null
  skills?: string[]
  projects?: PortfolioProject[]
  availableForMentorship?: boolean
}

export interface SkillEndorsement {
  id: string
  profileId: string
  endorserId: string
  skillName: string
  message?: string | null
  endorser?: {
    id: string
    name: string
    avatarUrl?: string | null
  }
  createdAt?: string
}

export interface SkillEndorsementGroup {
  skillName: string
  count: number
  viewerHasEndorsed?: boolean
  endorsers: {
    id: string
    name: string
    avatarUrl?: string | null
  }[]
}

export interface PublicTalentProfile {
  id: string
  username: string
  name: string
  avatarUrl?: string | null
  headline?: string | null
  bio?: string | null
  location?: string | null
  githubUrl?: string | null
  linkedinUrl?: string | null
  websiteUrl?: string | null
  skills: string[]
  projects: PortfolioProject[]
  endorsements: SkillEndorsementGroup[]
}

export interface EndorseSkillInput {
  skillName: string
  message?: string
}

export interface ListMembersParams {
  q?: string
  skill?: string
  availableForMentorship?: boolean
  cursor?: string
  limit?: number
}

export type ForumCategory =
  | 'GENERAL'
  | 'CAREER_GROWTH'
  | 'TECH_ARCHITECTURE'
  | 'HIRING_INSIGHTS'
  | 'INTERVIEW_PREP'

export interface ForumPost {
  id: string
  threadId: string
  authorId: string
  author?: MemberUserSummary
  content: string
  createdAt: string
  updatedAt: string
}

export interface ForumThread {
  id: string
  slug: string
  title: string
  content: string
  category: ForumCategory
  pinned: boolean
  locked: boolean
  authorId: string
  author?: MemberUserSummary
  posts?: ForumPost[]
  _count?: {
    posts: number
  }
  createdAt: string
  updatedAt: string
}

export interface CreateThreadInput {
  title: string
  content: string
  category: ForumCategory
}

export interface CreatePostInput {
  content: string
}

export interface CreateReportInput {
  threadId?: string
  postId?: string
  reason: string
}

export interface ForumReport {
  id: string
  threadId?: string | null
  thread?: ForumThread | null
  postId?: string | null
  post?: ForumPost | null
  reporterId: string
  reporter?: MemberUserSummary
  reason: string
  resolved: boolean
  resolvedAt?: string | null
  createdAt: string
}

export interface ResolveReportInput {
  action: 'dismiss' | 'delete_content' | 'lock_thread'
}

// --- Events Types ---
export type RsvpStatus = 'GOING' | 'INTERESTED' | 'CANCELLED'

export interface EventRsvp {
  id: string
  eventId: string
  userId: string
  user?: MemberUserSummary
  status: RsvpStatus
  createdAt: string
  updatedAt: string
}

export interface CommunityEvent {
  id: string
  slug: string
  title: string
  description: string
  location: string
  meetingUrl?: string | null
  startDate: string
  endDate: string
  capacity?: number | null
  published: boolean
  rsvps?: EventRsvp[]
  _count?: {
    rsvps: number
  }
  userRsvpStatus?: RsvpStatus | null
  createdAt: string
  updatedAt: string
}

export interface CreateEventInput {
  title: string
  description: string
  location?: string
  meetingUrl?: string
  startDate: string
  endDate: string
  capacity?: number
}

export interface RsvpEventInput {
  status: RsvpStatus
}

// --- Mentorship Types ---
export type MentorshipStatus = 'PENDING' | 'ACCEPTED' | 'COMPLETED' | 'DECLINED'

export interface MentorUser {
  id: string
  name: string
  avatarUrl?: string | null
  headline?: string | null
  location?: string | null
  memberProfile?: {
    id: string
    headline?: string | null
    bio?: string | null
    skills: string[]
    availableForMentorship: boolean
    githubUrl?: string | null
    linkedinUrl?: string | null
    websiteUrl?: string | null
  } | null
  mentorshipTopics?: string[]
}

export interface MentorshipMatch {
  id: string
  mentorId: string
  mentor: {
    id: string
    name: string
    avatarUrl?: string | null
    headline?: string | null
  }
  menteeId: string
  mentee: {
    id: string
    name: string
    avatarUrl?: string | null
    headline?: string | null
  }
  goal: string
  status: MentorshipStatus
  notes?: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateMentorshipRequestInput {
  mentorId: string
  goal: string
}

export interface UpdateMentorshipMatchInput {
  status: MentorshipStatus
  notes?: string
}

