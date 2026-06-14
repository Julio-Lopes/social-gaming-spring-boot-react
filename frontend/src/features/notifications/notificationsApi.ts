import { apiClient } from '../../api/client'
import type { PageResponse } from '../../api/types'
import type { NotificationResponse } from './types'

export async function getNotifications(page: number, size: number): Promise<PageResponse<NotificationResponse>> {
  const response = await apiClient.get<PageResponse<NotificationResponse>>('/api/notifications', {
    params: { page, size },
  })
  return response.data
}

export async function getUnreadCount(): Promise<number> {
  const response = await apiClient.get<number>('/api/notifications/unread-count')
  return response.data
}

export async function markAllNotificationsAsRead(): Promise<void> {
  await apiClient.post('/api/notifications/read-all')
}