import type { NotificationKind } from './types'

const PHRASES: Record<NotificationKind, string> = {
  NEW_FOLLOWER: 'começou a seguir você',
  NEW_LIKE: 'curtiu seu post',
  NEW_COMMENT: 'comentou no seu post',
}

export function getNotificationPhrase(type: NotificationKind): string {
  return PHRASES[type] ?? 'interagiu com você'
}