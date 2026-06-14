import { apiClient } from '../../api/client'
import type { RankingResponse } from './types'

export async function getRankings(limit = 10): Promise<RankingResponse[]> {
  const response = await apiClient.get<RankingResponse[]>('/api/rankings', {
    params: { limit },
  })
  return response.data
}