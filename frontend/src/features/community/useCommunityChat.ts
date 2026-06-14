import { useEffect, useState } from 'react'
import { publish, subscribeTopic } from '../../realtime/socketClient'
import type { ChatMessageResponse } from './types'

export function useCommunityChat(slug: string, enabled: boolean) {
  const [liveMessages, setLiveMessages] = useState<ChatMessageResponse[]>([])

  useEffect(() => {
    setLiveMessages([])

    if (!enabled) {
      return
    }

    const unsubscribe = subscribeTopic(`/topic/communities/${slug}/chat`, (message) => {
      try {
        const parsed = JSON.parse(message.body) as ChatMessageResponse
        setLiveMessages((previous) => [...previous, parsed])
      } catch {
        // ignora mensagens em formato inesperado
      }
    })

    return unsubscribe
  }, [slug, enabled])

  const sendMessage = (content: string) => {
    if (!content.trim()) {
      return
    }

    publish(`/app/communities/${slug}/chat`, { content: content.trim() })
  }

  return { liveMessages, sendMessage }
}