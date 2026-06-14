import { apiClient } from '../../api/client'
import type { PageResponse } from '../../api/types'
import type { CommentRequest, CommentResponse, CreatePostRequest, PostResponse } from './types'

export async function getFeed(page: number, size: number): Promise<PageResponse<PostResponse>> {
  const response = await apiClient.get<PageResponse<PostResponse>>('/api/posts/feed', {
    params: { page, size },
  })
  return response.data
}

export async function searchPosts(query: string, page: number, size: number): Promise<PageResponse<PostResponse>> {
  const response = await apiClient.get<PageResponse<PostResponse>>('/api/posts/search', {
    params: { q: query, page, size },
  })
  return response.data
}

export async function getUserPosts(username: string, page: number, size: number): Promise<PageResponse<PostResponse>> {
  const response = await apiClient.get<PageResponse<PostResponse>>(`/api/posts/user/${username}`, {
    params: { page, size },
  })
  return response.data
}

export async function createPost(data: CreatePostRequest): Promise<PostResponse> {
  const response = await apiClient.post<PostResponse>('/api/posts', data)
  return response.data
}

export async function likePost(postId: string): Promise<void> {
  await apiClient.post(`/api/posts/${postId}/like`)
}

export async function unlikePost(postId: string): Promise<void> {
  await apiClient.delete(`/api/posts/${postId}/like`)
}

export async function getComments(postId: string): Promise<CommentResponse[]> {
  const response = await apiClient.get<CommentResponse[]>(`/api/posts/${postId}/comments`)
  return response.data
}

export async function addComment(postId: string, data: CommentRequest): Promise<CommentResponse> {
  const response = await apiClient.post<CommentResponse>(`/api/posts/${postId}/comments`, data)
  return response.data
}