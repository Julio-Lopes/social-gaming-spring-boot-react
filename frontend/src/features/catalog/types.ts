export interface GameSummaryResponse {
  rawgId: number
  title: string
  coverUrl: string | null
  genres: string | null
  releasedAt: string | null
}

export type GameStatus = 'QUERO_JOGAR' | 'JOGANDO' | 'ZERADO' | 'ABANDONADO'

export interface UserGameResponse {
  id: string
  game: GameSummaryResponse
  status: GameStatus
  favorite: boolean
  rating: number | null
  review: string | null
  completedAt: string | null
  updatedAt: string
}

export interface UpsertUserGameRequest {
  status: GameStatus
  favorite?: boolean
  rating?: number
  review?: string
  completedAt?: string
}