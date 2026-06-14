import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { upsertLibraryGame } from '../catalog/catalogApi'
import { RecommendationCard } from './RecommendationCard'
import { getRecommendations } from './recommendationsApi'

export function RecommendationsTab() {
  const queryClient = useQueryClient()
  const [dismissed, setDismissed] = useState<Set<number>>(new Set())

  const { data, isLoading, isError } = useQuery({
    queryKey: ['recommendations'],
    queryFn: () => getRecommendations(10),
  })

  const addMutation = useMutation({
    mutationFn: (rawgId: number) => upsertLibraryGame(rawgId, { status: 'QUERO_JOGAR' }),
    onSuccess: (_data, rawgId) => {
      setDismissed((current) => new Set(current).add(rawgId))
      queryClient.invalidateQueries({ queryKey: ['library'] })
    },
  })

  const recommendations = (data ?? []).filter((recommendation) => !dismissed.has(recommendation.game.rawgId))

  return (
    <div>
      {isLoading && <p className="text-sm text-muted">Buscando recomendações...</p>}
      {isError && <p className="text-sm text-score-low">Não foi possível carregar recomendações agora.</p>}

      {!isLoading && !isError && recommendations.length === 0 && (
        <p className="text-sm text-muted">
          Sem recomendações por agora — marque alguns jogos como favoritos, zere ou avalie jogos na sua biblioteca
          pra começarmos a entender seu gosto.
        </p>
      )}

      <div className="columns-1 gap-4 sm:columns-2">
        {recommendations.map((recommendation) => (
          <div key={recommendation.game.rawgId} className="mb-4 break-inside-avoid">
            <RecommendationCard
              recommendation={recommendation}
              isAdding={addMutation.isPending && addMutation.variables === recommendation.game.rawgId}
              onAdd={() => addMutation.mutate(recommendation.game.rawgId)}
              onDismiss={() => setDismissed((current) => new Set(current).add(recommendation.game.rawgId))}
            />
          </div>
        ))}
      </div>
    </div>
  )
}