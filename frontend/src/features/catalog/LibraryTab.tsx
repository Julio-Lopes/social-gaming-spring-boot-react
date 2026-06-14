import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getLibrary } from './catalogApi'
import { LibraryGameCard } from './LibraryGameCard'
import { LibraryGameModal } from './LibraryGameModal'
import { STATUS_LABELS } from './statusLabels'
import type { GameStatus, UserGameResponse } from './types'

const FILTERS: Array<{ value: GameStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'Todos' },
  { value: 'JOGANDO', label: STATUS_LABELS.JOGANDO },
  { value: 'QUERO_JOGAR', label: STATUS_LABELS.QUERO_JOGAR },
  { value: 'ZERADO', label: STATUS_LABELS.ZERADO },
  { value: 'ABANDONADO', label: STATUS_LABELS.ABANDONADO },
]

export function LibraryTab() {
  const [filter, setFilter] = useState<GameStatus | 'ALL'>('ALL')
  const [editing, setEditing] = useState<UserGameResponse | null>(null)

  const libraryQuery = useQuery({
    queryKey: ['library', filter],
    queryFn: () => getLibrary(filter === 'ALL' ? undefined : filter),
  })

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-sm transition-colors ${
              filter === value ? 'bg-badge-bg text-badge-text' : 'text-muted hover:text-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {libraryQuery.isLoading && <p className="mt-3 text-sm text-muted">Carregando biblioteca...</p>}
      {libraryQuery.data?.length === 0 && (
        <p className="mt-3 text-sm text-muted">Nenhum jogo nessa categoria ainda.</p>
      )}

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {libraryQuery.data?.map((userGame) => (
          <LibraryGameCard key={userGame.id} userGame={userGame} onEdit={() => setEditing(userGame)} />
        ))}
      </div>

      {editing && <LibraryGameModal userGame={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}