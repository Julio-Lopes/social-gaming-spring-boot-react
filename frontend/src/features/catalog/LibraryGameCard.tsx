import { IconDeviceGamepad2, IconHeartFilled } from '@tabler/icons-react'
import { STATUS_LABELS } from './statusLabels'
import type { UserGameResponse } from './types'

interface LibraryGameCardProps {
  userGame: UserGameResponse
  onEdit: () => void
}

export function LibraryGameCard({ userGame, onEdit }: LibraryGameCardProps) {
  const { game } = userGame

  return (
    <button
      onClick={onEdit}
      className="flex gap-3 rounded-xl border border-border bg-surface p-3 text-left transition-colors hover:border-accent"
    >
      {game.coverUrl ? (
        <img src={game.coverUrl} alt={game.title} className="h-20 w-20 rounded-lg object-cover" />
      ) : (
        <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-badge-bg text-badge-text">
          <IconDeviceGamepad2 size={24} />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate font-display text-sm font-bold">{game.title}</p>
          {userGame.favorite && <IconHeartFilled size={14} className="text-accent" />}
        </div>

        <span className="mt-1 inline-block rounded-full bg-badge-bg px-2 py-0.5 text-xs font-medium text-badge-text">
          {STATUS_LABELS[userGame.status]}
        </span>

        {userGame.rating !== null && (
          <p className="mt-1 text-xs text-muted">
            Nota: <strong className="text-text">{userGame.rating}/10</strong>
          </p>
        )}
      </div>
    </button>
  )
}