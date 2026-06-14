import { apiClient } from '../../api/client'
import type { GameStatus, GameSummaryResponse, UpsertUserGameRequest, UserGameResponse } from './types'

export async function searchGames(query: string): Promise<GameSummaryResponse[]> {
  const response = await apiClient.get<GameSummaryResponse[]>('/api/games/search', {
    params: { query },
  })
  return response.data
}

export async function getLibrary(status?: GameStatus): Promise<UserGameResponse[]> {
  const response = await apiClient.get<UserGameResponse[]>('/api/library/games', {
    params: status ? { status } : undefined,
  })
  return response.data
}

export async function getLibraryByUsername(username: string, status?: GameStatus): Promise<UserGameResponse[]> {
  const response = await apiClient.get<UserGameResponse[]>(`/api/library/games/user/${username}`, {
    params: status ? { status } : undefined,
  })
  return response.data
}

export async function upsertLibraryGame(rawgId: number, data: UpsertUserGameRequest): Promise<UserGameResponse> {
  const response = await apiClient.put<UserGameResponse>(`/api/library/games/${rawgId}`, data)
  return response.data
}

export async function removeLibraryGame(rawgId: number): Promise<void> {
  await apiClient.delete(`/api/library/games/${rawgId}`)
}