import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { getErrorMessage } from '../../api/errors'
import { removeLibraryGame, upsertLibraryGame } from './catalogApi'
import { STATUS_LABELS, STATUS_OPTIONS } from './statusLabels'
import type { GameStatus, UserGameResponse } from './types'

interface LibraryGameModalProps {
  userGame: UserGameResponse
  onClose: () => void
}

export function LibraryGameModal({ userGame, onClose }: LibraryGameModalProps) {
  const queryClient = useQueryClient()

  const [status, setStatus] = useState<GameStatus>(userGame.status)
  const [favorite, setFavorite] = useState(userGame.favorite)
  const [rating, setRating] = useState(userGame.rating?.toString() ?? '')
  const [review, setReview] = useState(userGame.review ?? '')
  const [completedAt, setCompletedAt] = useState(userGame.completedAt ?? '')

  const saveMutation = useMutation({
    mutationFn: () =>
      upsertLibraryGame(userGame.game.rawgId, {
        status,
        favorite,
        rating: rating ? Number(rating) : undefined,
        review: review.trim() || undefined,
        completedAt: completedAt || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      onClose()
    },
  })

  const removeMutation = useMutation({
    mutationFn: () => removeLibraryGame(userGame.game.rawgId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] })
      onClose()
    },
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    saveMutation.mutate()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6" onClick={onClose}>
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6"
      >
        <h2 className="font-display text-lg font-bold">{userGame.game.title}</h2>

        <form onSubmit={handleSubmit} className="mt-4">
          <div className="mb-3">
            <label htmlFor="status" className="mb-1 block text-sm font-medium text-text">
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(event) => setStatus(event.target.value as GameStatus)}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text outline-none transition-colors focus:border-accent"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {STATUS_LABELS[option]}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3 flex items-center gap-2">
            <input
              id="favorite"
              type="checkbox"
              checked={favorite}
              onChange={(event) => setFavorite(event.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            <label htmlFor="favorite" className="text-sm text-text">
              Favorito
            </label>
          </div>

          <div className="mb-3">
            <label htmlFor="rating" className="mb-1 block text-sm font-medium text-text">
              Nota (1-10)
            </label>
            <input
              id="rating"
              type="number"
              min={1}
              max={10}
              value={rating}
              onChange={(event) => setRating(event.target.value)}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text outline-none transition-colors focus:border-accent"
            />
          </div>

          <div className="mb-3">
            <label htmlFor="completedAt" className="mb-1 block text-sm font-medium text-text">
              Data de conclusão
            </label>
            <input
              id="completedAt"
              type="date"
              value={completedAt}
              onChange={(event) => setCompletedAt(event.target.value)}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text outline-none transition-colors focus:border-accent"
            />
          </div>

          <div className="mb-3">
            <label htmlFor="review" className="mb-1 block text-sm font-medium text-text">
              Review
            </label>
            <textarea
              id="review"
              value={review}
              onChange={(event) => setReview(event.target.value)}
              rows={3}
              maxLength={5000}
              className="w-full resize-none rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text outline-none transition-colors focus:border-accent"
            />
          </div>

          {(saveMutation.isError || removeMutation.isError) && (
            <p className="mb-2 text-sm text-score-low">
              {getErrorMessage(saveMutation.error ?? removeMutation.error)}
            </p>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => removeMutation.mutate()}
              disabled={removeMutation.isPending}
              className="rounded-lg border border-border px-4 py-2 text-sm text-score-low transition-colors hover:border-score-low disabled:opacity-60"
            >
              {removeMutation.isPending ? 'Removendo...' : 'Remover'}
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-border px-4 py-2 text-sm text-muted transition-colors hover:text-text"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-contrast transition-opacity disabled:opacity-60"
              >
                {saveMutation.isPending ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}