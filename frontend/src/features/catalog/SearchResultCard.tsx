import { IconDeviceGamepad2 } from '@tabler/icons-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { upsertLibraryGame } from './catalogApi'
import { STATUS_LABELS, STATUS_OPTIONS } from './statusLabels'
import type { GameStatus, GameSummaryResponse } from './types'

interface SearchResultCardProps {
  game: GameSummaryResponse
}

export function SearchResultCard({ game }: SearchResultCardProps) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (status: GameStatus) => upsertLibraryGame(game.rawgId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] })
    },
  })

  const year = game.releasedAt ? new Date(game.releasedAt).getFullYear() : null
  const subtitle = [game.genres, year].filter(Boolean).join(' · ')

  return (
    <div className="rounded-xl border border-border bg-surface p-3">
      <div className="flex gap-3">
        {game.coverUrl ? (
          <img src={game.coverUrl} alt={game.title} className="h-20 w-20 rounded-lg object-cover" />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-badge-bg text-badge-text">
            <IconDeviceGamepad2 size={24} />
          </div>
        )}

        <div className="flex-1">
          <p className="font-display text-sm font-bold">{game.title}</p>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>
      </div>

      <select
        defaultValue=""
        disabled={mutation.isPending}
        onChange={(event) => {
          const status = event.target.value as GameStatus
          if (status) {
            mutation.mutate(status)
          }
        }}
        className="mt-3 w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text outline-none transition-colors focus:border-accent"
      >
        <option value="" disabled>
          Adicionar à biblioteca...
        </option>
        {STATUS_OPTIONS.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </select>

      {mutation.isSuccess && <p className="mt-1 text-xs text-score-high">Adicionado à biblioteca!</p>}
    </div>
  )
}