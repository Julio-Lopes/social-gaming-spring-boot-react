import { IconBell } from '@tabler/icons-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from './Avatar'
import { getNotificationPhrase } from '../features/notifications/notificationText'
import { getNotifications, getUnreadCount, markAllNotificationsAsRead } from '../features/notifications/notificationsApi'
import { formatRelativeTime } from '../utils/formatRelativeTime'

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const unreadCountQuery = useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: getUnreadCount,
  })

  const notificationsQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: () => getNotifications(0, 10),
    enabled: open,
  })

  const markAllReadMutation = useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] })
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const handleToggle = () => {
    const next = !open
    setOpen(next)

    if (next && (unreadCountQuery.data ?? 0) > 0) {
      markAllReadMutation.mutate()
    }
  }

  const unreadCount = unreadCountQuery.data ?? 0
  const notifications = notificationsQuery.data?.content ?? []

  return (
    <div className="relative flex-shrink-0">
      <button
        onClick={handleToggle}
        aria-label="Notificações"
        title="Notificações"
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:text-text"
      >
        <IconBell size={20} />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-2 w-2 rounded-full bg-accent" />
        )}
      </button>

      {open && (
        <>
          <button
            aria-label="Fechar notificações"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full z-20 mt-2 w-80 max-w-[90vw] rounded-xl border border-border bg-surface p-2 shadow-lg">
            <p className="px-2 py-1 font-display text-sm font-bold">Notificações</p>

            {notificationsQuery.isLoading && <p className="px-2 py-2 text-sm text-muted">Carregando...</p>}
            {!notificationsQuery.isLoading && notifications.length === 0 && (
              <p className="px-2 py-2 text-sm text-muted">Nenhuma notificação ainda.</p>
            )}

            <ul className="flex flex-col">
              {notifications.map((notification) => (
                <li key={notification.id}>
                  <Link
                    to={notification.actor ? `/perfil/${notification.actor.username}` : '#'}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 rounded-lg p-2 text-sm transition-colors hover:bg-bg"
                  >
                    <Avatar
                      username={notification.actor?.username ?? '?'}
                      avatarUrl={notification.actor?.avatarUrl}
                      size={32}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="font-medium text-text">{notification.actor?.username}</span>{' '}
                      <span className="text-muted">{getNotificationPhrase(notification.type)}</span>
                    </span>
                    <span className="flex-shrink-0 font-mono text-[10px] text-muted">
                      {formatRelativeTime(notification.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}