import { IconDeviceGamepad2, IconHeartFilled } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getLibraryByUsername } from './catalogApi'
import { STATUS_LABELS, STATUS_OPTIONS } from './statusLabels'
import type { GameStatus } from './types'

interface ProfileLibraryGridProps {
  username: string
}

export function ProfileLibraryGrid({ username }: ProfileLibraryGridProps) {
  const [status, setStatus] = useState<GameStatus | undefined>(undefined)

  const { data, isLoading } = useQuery({
    queryKey: ['profile-library', username, status],
    queryFn: () => getLibraryByUsername(username, status),
  })

  const chipClass = (active: boolean) =>
    `flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
      active ? 'bg-badge-bg text-badge-text' : 'border border-border text-muted hover:text-text'
    }`

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button onClick={() => setStatus(undefined)} className={chipClass(!status)}>
          Todos
        </button>
        {STATUS_OPTIONS.map((option) => (
          <button key={option} onClick={() => setStatus(option)} className={chipClass(status === option)}>
            {STATUS_LABELS[option]}
          </button>
        ))}
      </div>

      {isLoading && <p className="mt-3 text-sm text-muted">Carregando biblioteca...</p>}
      {!isLoading && (data?.length ?? 0) === 0 && (
        <p className="mt-3 text-sm text-muted">Nenhum jogo encontrado para esse filtro.</p>
      )}

      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {data?.map((userGame) => (
          <div
            key={userGame.id}
            className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-surface"
            title={userGame.game.title}
          >
            {userGame.game.coverUrl ? (
              <img src={userGame.game.coverUrl} alt={userGame.game.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-badge-bg text-badge-text">
                <IconDeviceGamepad2 size={24} />
              </div>
            )}

            {userGame.favorite && (
              <IconHeartFilled size={14} className="absolute right-1.5 top-1.5 text-accent drop-shadow" />
            )}

            {userGame.rating !== null && (
              <span className="absolute bottom-1.5 left-1.5 rounded-md bg-bg/80 px-1.5 py-0.5 font-display text-xs font-bold text-text">
                {userGame.rating}
              </span>
            )}

            <div className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-1.5 pb-1 pt-4 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
              {userGame.game.title}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}