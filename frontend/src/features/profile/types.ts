export interface UserProfileResponse {
  id: string
  username: string
  email: string
  bio: string | null
  avatarUrl: string | null
  createdAt: string
}

export interface PublicProfileResponse {
  username: string
  bio: string | null
  avatarUrl: string | null
  createdAt: string
}

export interface UpdateProfileRequest {
  bio?: string
  avatarUrl?: string
}

export interface GenreCount {
  genre: string
  count: number
}

export interface ProfileStatsResponse {
  zerados: number
  jogando: number
  queroJogar: number
  abandonados: number
  favoritos: number
  favoriteGenre: string | null
  averageRating: number | null
  genreDistribution: GenreCount[]
}

export interface FollowCountsResponse {
  followers: number
  following: number
}

export interface FollowUserResponse {
  username: string
  bio: string | null
  avatarUrl: string | null
}