import type { AuthorResponse } from '../feed/types'

export interface RankingResponse {
  user: AuthorResponse
  completedGames: number
  averageRating: number | null
}