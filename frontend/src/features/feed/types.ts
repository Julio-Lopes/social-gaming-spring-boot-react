export interface AuthorResponse {
  username: string
  avatarUrl: string | null
}

export interface GameSummaryResponse {
  rawgId: number
  title: string
  coverUrl: string | null
  genres: string | null
  releasedAt: string | null
}

export type PostType = 'MANUAL' | 'ACTIVITY'

export type ActivityType = 'started_playing' | 'completed' | 'added_favorite' | 'rated'

export interface PostResponse {
  id: string
  author: AuthorResponse
  type: PostType
  activityType: ActivityType | null
  content: string | null
  imageUrl: string | null
  rating: number | null
  review: string | null
  game: GameSummaryResponse | null
  likesCount: number
  commentsCount: number
  likedByMe: boolean
  createdAt: string
}

export interface CommentResponse {
  id: string
  author: AuthorResponse
  content: string
  createdAt: string
}

export interface CreatePostRequest {
  content?: string
  imageUrl?: string
  gameRawgId?: number
}

export interface CommentRequest {
  content: string
}