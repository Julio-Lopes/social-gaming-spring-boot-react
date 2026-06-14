import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useAppSelector } from '../app/hooks'
import { selectIsAuthenticated } from '../features/auth/authSlice'
import { disconnectStomp, subscribeTopic } from './socketClient'

export function useNotificationsSocket() {
  const queryClient = useQueryClient()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectStomp()
      return
    }

    const unsubscribe = subscribeTopic('/user/queue/notifications', () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] })
    })

    return unsubscribe
  }, [isAuthenticated, queryClient])
}