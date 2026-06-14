import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { disconnectTwitch, getTwitchAuthUrl, getTwitchStatus } from './twitchApi'

export function TwitchConnect() {
  const queryClient = useQueryClient()
  const [connecting, setConnecting] = useState(false)

  const statusQuery = useQuery({
    queryKey: ['twitch-status'],
    queryFn: getTwitchStatus,
    staleTime: 60 * 1000, 
  })

  const handleConnect = async () => {
    setConnecting(true)
    try {
      const url = await getTwitchAuthUrl()
      window.location.href = url
    } catch {
      setConnecting(false)
    }
  }

  const disconnectMutation = useMutation({
    mutationFn: disconnectTwitch,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['twitch-status'] }),
  })

  const status = statusQuery.data

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[#9146FF] font-display text-xs font-bold text-white">
            Tv
          </span>
          <div>
            <p className="font-display text-sm font-bold">Twitch</p>
            {statusQuery.isLoading ? (
              <p className="text-xs text-muted">Verificando...</p>
            ) : status?.connected && status.twitchLogin ? (
              <p className="text-xs text-muted">
                Conectado como <strong className="text-text">{status.twitchLogin}</strong>
              </p>
            ) : (
              <p className="text-xs text-muted">Não conectado</p>
            )}
          </div>
        </div>

        {status?.connected ? (
          <button
            onClick={() => disconnectMutation.mutate()}
            disabled={disconnectMutation.isPending}
            className="rounded-lg border border-border px-3 py-1.5 text-sm text-muted transition-colors hover:text-text disabled:opacity-60"
          >
            {disconnectMutation.isPending ? 'Desvinculando...' : 'Desvincular'}
          </button>
        ) : (
          <button
            onClick={handleConnect}
            disabled={connecting || statusQuery.isLoading}
            className="rounded-lg bg-[#9146FF] px-3 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {connecting ? 'Redirecionando...' : 'Conectar'}
          </button>
        )}
      </div>

      {status?.connected && status.liveStatus?.live && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-bg p-2">
          <span className="h-2 w-2 flex-shrink-0 animate-pulse rounded-full bg-score-high" />
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-text">{status.liveStatus.title}</p>
            <p className="truncate text-xs text-muted">
              {status.liveStatus.gameName} · {status.liveStatus.viewerCount?.toLocaleString('pt-BR')} viewers
            </p>
          </div>
          <a
            href={`https://twitch.tv/${status.twitchLogin}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 rounded-lg bg-[#9146FF] px-2.5 py-1 text-xs font-bold text-white"
          >
            Assistir
          </a>
        </div>
      )}
    </div>
  )
}