export interface CommunityResponse {
  id: string
  name: string
  slug: string
  description: string | null
  tag: string | null
  membersCount: number
  joined: boolean
}

export interface ChatAuthor {
  username: string
  avatarUrl: string | null
}

export interface ChatMessageResponse {
  id: string
  communityId: string
  author: ChatAuthor
  content: string
  createdAt: string
}