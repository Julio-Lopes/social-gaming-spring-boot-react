import { IconArrowLeft, IconSend, IconUsers } from '@tabler/icons-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { formatRelativeTime } from '../../utils/formatRelativeTime'
import { getChatHistory, getCommunity, joinCommunity, leaveCommunity } from './communityApi'
import { useCommunityBanner } from './useCommunityBanner'
import { useCommunityChat } from './useCommunityChat'
import type { ChatMessageResponse } from './types'

export function CommunityPage() {
  const { slug } = useParams<{ slug: string }>()
  const queryClient = useQueryClient()
  const [text, setText] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  const communityQuery = useQuery({
    queryKey: ['community', slug],
    queryFn: () => getCommunity(slug as string),
    enabled: Boolean(slug),
  })

  const historyQuery = useQuery({
    queryKey: ['community-chat-history', slug],
    queryFn: () => getChatHistory(slug as string),
    enabled: Boolean(slug),
  })

  const joinMutation = useMutation({
    mutationFn: () => joinCommunity(slug as string),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community', slug] }),
  })

  const leaveMutation = useMutation({
    mutationFn: () => leaveCommunity(slug as string),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community', slug] }),
  })

  const joined = communityQuery.data?.joined ?? false
  const bannerQuery = useCommunityBanner(slug ?? '', communityQuery.data?.name ?? '')
  const bannerUrl = bannerQuery.data
  const { liveMessages, sendMessage } = useCommunityChat(slug as string, joined)

  const historyMessages = (historyQuery.data?.content ?? []).slice().reverse()
  const messages: ChatMessageResponse[] = [...historyMessages, ...liveMessages]

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [messages.length])

  const handleSend = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!text.trim()) return
    sendMessage(text)
    setText('')
  }

  if (communityQuery.isLoading) {
    return <div className="mx-auto max-w-4xl p-6 text-sm text-muted">Carregando comunidade...</div>
  }

  const community = communityQuery.data
  if (!community) {
    return <div className="mx-auto max-w-4xl p-6 text-sm text-score-low">Comunidade não encontrada.</div>
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 p-4 sm:p-6">

      {/* Hero do grupo */}
      <div className="overflow-hidden rounded-panel border border-border bg-surface shadow-panel">
        <div
          className="relative px-5 py-6"
          style={{ background: 'linear-gradient(135deg, rgba(139,92,246,.4), rgba(30,41,59,.9))' }}
        >
          {bannerUrl && (
            <img
              src={bannerUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-20"
            />
          )}
          <Link
            to="/comunidades"
            className="relative z-10 mb-4 flex items-center gap-1.5 font-mono text-xs text-muted/70 transition-colors hover:text-muted"
          >
            <IconArrowLeft size={14} /> comunidades
          </Link>

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-accent/20 text-accent">
                <IconUsers size={24} />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold sm:text-2xl">{community.name}</h1>
                <p className="text-xs text-muted">
                  <strong className="text-text">{community.membersCount}</strong> membros
                  {community.tag && <> · {community.tag}</>}
                </p>
              </div>
            </div>

            <button
              onClick={() => (joined ? leaveMutation.mutate() : joinMutation.mutate())}
              disabled={joinMutation.isPending || leaveMutation.isPending}
              className={`flex-shrink-0 rounded-xl px-4 py-2 text-sm font-bold transition-opacity disabled:opacity-60 ${
                joined ? 'border border-border/50 text-white/70 hover:text-white' : 'bg-accent text-accent-contrast'
              }`}
            >
              {joined ? 'Sair' : 'Entrar'}
            </button>
          </div>

          {community.description && (
            <p className="relative z-10 mt-3 text-sm text-muted">{community.description}</p>
          )}
        </div>
      </div>

      {/* Chat */}
      <div className="overflow-hidden rounded-panel border border-border bg-surface shadow-panel">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="font-mono text-xs uppercase tracking-wide text-muted">Chat ao vivo</p>
          {!joined && (
            <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-muted">
              Entre para participar
            </span>
          )}
        </div>

        {/* Mensagens */}
        <div ref={scrollRef} className="flex h-[50vh] flex-col overflow-y-auto p-4 sm:h-[60vh]">
          {historyQuery.isLoading && <p className="text-sm text-muted">Carregando mensagens...</p>}
          {!historyQuery.isLoading && messages.length === 0 && (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
              <IconUsers size={32} className="text-muted opacity-40" />
              <p className="text-sm text-muted">Nenhuma mensagem ainda.</p>
              <p className="text-xs text-muted opacity-60">Seja o primeiro a falar!</p>
            </div>
          )}

          <ul className="flex flex-col gap-4">
            {messages.map((message) => (
              <li key={message.id} className="flex gap-3">
                <Avatar username={message.author.username} avatarUrl={message.author.avatarUrl} size={34} />
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-sm font-bold">{message.author.username}</span>
                    <span className="font-mono text-[10px] text-muted">
                      {formatRelativeTime(message.createdAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 whitespace-pre-wrap text-sm leading-relaxed text-text/90">
                    {message.content}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="flex gap-2 border-t border-border p-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={joined ? 'Escreva uma mensagem...' : 'Entre na comunidade para conversar'}
            disabled={!joined}
            className="flex-1 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm text-text outline-none transition-colors focus:border-accent disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!joined || !text.trim()}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-accent text-accent-contrast transition-opacity disabled:opacity-40"
            aria-label="Enviar"
          >
            <IconSend size={18} />
          </button>
        </form>
      </div>
    </div>
  )
}