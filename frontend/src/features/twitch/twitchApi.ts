import { apiClient } from '../../api/client'

export interface TwitchStatusResponse {
  connected: boolean
  twitchLogin: string | null
  liveStatus: {
    live: boolean
    gameName: string | null
    title: string | null
    viewerCount: number
    startedAt: string | null
    thumbnailUrl: string | null
  } | null
}

export async function getTwitchAuthUrl(): Promise<string> {
  const response = await apiClient.get<string>('/api/twitch/auth-url')
  return response.data
}

export async function processTwitchCallback(code: string): Promise<void> {
  await apiClient.get('/api/twitch/callback', { params: { code } })
}

export async function getTwitchStatus(): Promise<TwitchStatusResponse> {
  const response = await apiClient.get<TwitchStatusResponse>('/api/twitch/status')
  return response.data
}

export async function disconnectTwitch(): Promise<void> {
  await apiClient.delete('/api/twitch')
}