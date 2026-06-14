import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { searchGames } from './catalogApi'
import { SearchResultCard } from './SearchResultCard'

export function SearchTab() {
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const timeout = setTimeout(() => setQuery(input.trim()), 400)
    return () => clearTimeout(timeout)
  }, [input])

  const searchQuery = useQuery({
    queryKey: ['game-search', query],
    queryFn: () => searchGames(query),
    enabled: query.length >= 2,
  })

  return (
    <div>
      <input
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Buscar jogos..."
        className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text outline-none transition-colors focus:border-accent"
      />

      {query.length < 2 && <p className="mt-3 text-sm text-muted">Digite ao menos 2 caracteres para buscar.</p>}
      {searchQuery.isLoading && <p className="mt-3 text-sm text-muted">Buscando...</p>}
      {searchQuery.isError && <p className="mt-3 text-sm text-score-low">Não foi possível buscar jogos.</p>}
      {searchQuery.data?.length === 0 && <p className="mt-3 text-sm text-muted">Nenhum jogo encontrado.</p>}

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {searchQuery.data?.map((game) => (
          <SearchResultCard key={game.rawgId} game={game} />
        ))}
      </div>
    </div>
  )
}