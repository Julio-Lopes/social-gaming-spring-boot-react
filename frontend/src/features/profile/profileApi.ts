import { apiClient } from '../../api/client'
import type {
  FollowCountsResponse,
  FollowUserResponse,
  ProfileStatsResponse,
  PublicProfileResponse,
  UpdateProfileRequest,
  UserProfileResponse,
} from './types'

export async function getMe(): Promise<UserProfileResponse> {
  const response = await apiClient.get<UserProfileResponse>('/api/users/me')
  return response.data
}

export async function updateProfile(data: UpdateProfileRequest): Promise<UserProfileResponse> {
  const response = await apiClient.patch<UserProfileResponse>('/api/users/me', data)
  return response.data
}

export async function getPublicProfile(username: string): Promise<PublicProfileResponse> {
  const response = await apiClient.get<PublicProfileResponse>(`/api/users/${username}`)
  return response.data
}

export async function getProfileStats(username: string): Promise<ProfileStatsResponse> {
  const response = await apiClient.get<ProfileStatsResponse>(`/api/users/${username}/stats`)
  return response.data
}

export async function getFollowCounts(username: string): Promise<FollowCountsResponse> {
  const response = await apiClient.get<FollowCountsResponse>(`/api/users/${username}/follow-counts`)
  return response.data
}

export async function getFollowers(username: string): Promise<FollowUserResponse[]> {
  const response = await apiClient.get<FollowUserResponse[]>(`/api/users/${username}/followers`)
  return response.data
}

export async function getFollowing(username: string): Promise<FollowUserResponse[]> {
  const response = await apiClient.get<FollowUserResponse[]>(`/api/users/${username}/following`)
  return response.data
}

export async function followUser(username: string): Promise<void> {
  await apiClient.post(`/api/users/${username}/follow`)
}

export async function unfollowUser(username: string): Promise<void> {
  await apiClient.delete(`/api/users/${username}/follow`)
}