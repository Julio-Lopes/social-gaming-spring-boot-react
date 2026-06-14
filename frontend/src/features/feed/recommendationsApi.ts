import { apiClient } from '../../api/client'
import type { RecommendationResponse } from './recommendationTypes'

export async function getRecommendations(limit = 10): Promise<RecommendationResponse[]> {
  const response = await apiClient.get<RecommendationResponse[]>('/api/games/recommendations', {
    params: { limit },
  })
  return response.data
}