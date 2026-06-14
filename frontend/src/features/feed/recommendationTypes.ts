import type { GameSummaryResponse } from '../catalog/types'

export interface RecommendationResponse {
  game: GameSummaryResponse
  matchScore: number
  reasons: string[]
}