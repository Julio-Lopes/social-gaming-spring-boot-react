import { IconDeviceGamepad2, IconPlus, IconSparkles, IconX } from '@tabler/icons-react'
import type { RecommendationResponse } from './recommendationTypes'

const SEGMENTS = 10

interface RecommendationCardProps {
  recommendation: RecommendationResponse
  onAdd: () => void
  onDismiss: () => void
  isAdding?: boolean
}

export function RecommendationCard({ recommendation, onAdd, onDismiss, isAdding }: RecommendationCardProps) {
  const { game, matchScore, reasons } = recommendation
  const filledSegments = Math.round((matchScore / 100) * SEGMENTS)

  return (
    <article className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-center gap-3">
        {game.coverUrl ? (
          <img src={game.coverUrl} alt={game.title} className="h-16 w-16 flex-shrink-0 rounded-lg object-cover" />
        ) : (
          <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-lg bg-badge-bg text-badge-text">
            <IconDeviceGamepad2 size={24} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wide text-accent">
            <IconSparkles size={14} /> Drop recomendado · {matchScore}%
          </p>
          <p className="truncate font-display text-base font-bold">{game.title}</p>
          {game.genres && <p className="truncate text-xs text-muted">{game.genres}</p>}
        </div>
      </div>

      <div className="mt-3 flex gap-1" aria-hidden="true">
        {Array.from({ length: SEGMENTS }).map((_, index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full ${index < filledSegments ? 'bg-accent' : 'bg-border'}`}
          />
        ))}
      </div>

      {reasons.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {reasons.map((reason) => (
            <span key={reason} className="rounded-full bg-badge-bg px-2 py-0.5 text-xs font-medium text-badge-text">
              {reason}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <button
          onClick={onAdd}
          disabled={isAdding}
          className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-contrast transition-opacity disabled:opacity-60"
        >
          <IconPlus size={16} /> Adicionar
        </button>
        <button
          onClick={onDismiss}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm text-muted transition-colors hover:text-text"
        >
          <IconX size={16} /> Dispensar
        </button>
      </div>
    </article>
  )
}