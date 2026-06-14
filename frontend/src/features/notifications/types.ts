export type NotificationKind = 'NEW_FOLLOWER' | 'NEW_LIKE' | 'NEW_COMMENT'

export interface NotificationActor {
  username: string
  avatarUrl: string | null
}

export interface NotificationResponse {
  id: string
  type: NotificationKind
  actor: NotificationActor | null
  referenceId: string | null
  read: boolean
  createdAt: string
}