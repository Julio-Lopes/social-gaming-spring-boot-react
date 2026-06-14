import { apiClient } from '../../api/client'
import type { PageResponse } from '../../api/types'
import type { ChatMessageResponse, CommunityResponse } from './types'

export async function getCommunities(): Promise<CommunityResponse[]> {
  const response = await apiClient.get<CommunityResponse[]>('/api/communities')
  return response.data
}

export async function getCommunity(slug: string): Promise<CommunityResponse> {
  const response = await apiClient.get<CommunityResponse>(`/api/communities/${slug}`)
  return response.data
}

export async function joinCommunity(slug: string): Promise<void> {
  await apiClient.post(`/api/communities/${slug}/join`)
}

export async function leaveCommunity(slug: string): Promise<void> {
  await apiClient.delete(`/api/communities/${slug}/join`)
}

export async function getChatHistory(slug: string, page = 0, size = 30): Promise<PageResponse<ChatMessageResponse>> {
  const response = await apiClient.get<PageResponse<ChatMessageResponse>>(`/api/communities/${slug}/chat`, {
    params: { page, size },
  })
  return response.data
}