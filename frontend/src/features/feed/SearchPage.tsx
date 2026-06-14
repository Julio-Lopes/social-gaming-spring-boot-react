import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { apiClient } from '../../api/client'
import type { PublicProfileResponse } from '../profile/types'
import { Avatar } from '../../components/Avatar'
import { resolveAssetUrl } from '../../utils/resolveAssetUrl'
import { PostCard } from './PostCard'
import { searchPosts } from './feedApi'

type SearchFilter = 'all' | 'players' | 'posts'

async function searchUsers(q: string): Promise<PublicProfileResponse[]> {
  const response = await apiClient.get<PublicProfileResponse[]>('/api/users/search', { params: { q } })
  return response.data
}

export function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q')?.trim() ?? ''
  const [filter, setFilter] = useState<SearchFilter>('all')

  const usersQuery = useQuery({
    queryKey: ['user-search', query],
    queryFn: () => searchUsers(query),
    enabled: query.length > 0 && (filter === 'all' || filter === 'players'),
  })

  const postsQuery = useInfiniteQuery({
    queryKey: ['posts-search', query],
    queryFn: ({ pageParam }) => searchPosts(query, pageParam, 10),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
    enabled: query.length > 0 && (filter === 'all' || filter === 'posts'),
  })

  const users = usersQuery.data ?? []
  const posts = postsQuery.data?.pages.flatMap((page) => page.content) ?? []

  const chips: { key: SearchFilter; label: string }[] = [
    { key: 'all', label: 'Tudo' },
    { key: 'players', label: 'Jogadores' },
    { key: 'posts', label: 'Posts' },
  ]

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <h1 className="font-display text-xl font-bold">
        Resultados para <span className="text-accent">"{query}"</span>
      </h1>
      <p className="mt-1 text-sm text-muted">Jogadores, posts e atividades ligados ao termo buscado.</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {chips.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              filter === key
                ? 'border-accent bg-badge-bg text-badge-text'
                : 'border-border text-muted hover:text-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {!query && <p className="mt-6 text-sm text-muted">Digite algo na busca para encontrar jogadores e posts.</p>}

      {query && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Jogadores */}
          {(filter === 'all' || filter === 'players') && (
            <div>
              <p className="mb-3 font-mono text-xs uppercase tracking-wide text-muted">Jogadores</p>
              {usersQuery.isLoading && <p className="text-sm text-muted">Buscando...</p>}
              {!usersQuery.isLoading && users.length === 0 && (
                <p className="text-sm text-muted">Nenhum jogador encontrado.</p>
              )}
              <div className="flex flex-col gap-2">
                {users.map((user) => (
                  <Link
                    key={user.username}
                    to={`/perfil/${user.username}`}
                    className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 transition-colors hover:border-accent"
                  >
                    <Avatar username={user.username} avatarUrl={resolveAssetUrl(user.avatarUrl)} size={48} />
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-bold">{user.username}</p>
                      {user.bio && <p className="truncate text-xs text-muted">{user.bio}</p>}
                    </div>
                    <span className="flex-shrink-0 rounded-full bg-badge-bg px-2.5 py-1 text-xs font-medium text-badge-text">
                      ver perfil
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Posts */}
          {(filter === 'all' || filter === 'posts') && (
            <div>
              <p className="mb-3 font-mono text-xs uppercase tracking-wide text-muted">Posts e atividades</p>
              {postsQuery.isLoading && <p className="text-sm text-muted">Buscando...</p>}
              {!postsQuery.isLoading && posts.length === 0 && (
                <p className="text-sm text-muted">Nenhum post encontrado.</p>
              )}
              <div className="flex flex-col gap-3">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
              {postsQuery.hasNextPage && (
                <button
                  onClick={() => postsQuery.fetchNextPage()}
                  disabled={postsQuery.isFetchingNextPage}
                  className="mx-auto mt-4 block rounded-lg border border-border px-4 py-2 text-sm text-muted hover:text-text disabled:opacity-60"
                >
                  {postsQuery.isFetchingNextPage ? 'Carregando...' : 'Carregar mais'}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}