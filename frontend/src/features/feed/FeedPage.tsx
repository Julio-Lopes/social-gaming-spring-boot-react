import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { getLibrary } from '../catalog/catalogApi'
import { useCurrentUser } from '../profile/useCurrentUser'
import { getProfileStats } from '../profile/profileApi'
import { resolveAssetUrl } from '../../utils/resolveAssetUrl'
import { CreatePostForm } from './CreatePostForm'
import { getFeed } from './feedApi'
import { PostCard } from './PostCard'
import { RecommendationsTab } from './RecommendationsTab'

type FeedTab = 'amigos' | 'recomendados'

function FriendsFeed() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError } = useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: ({ pageParam }) => getFeed(pageParam, 20),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
  })

  const posts = data?.pages.flatMap((page) => page.content) ?? []

  return (
    <div>
      <div className="mb-4">
        <CreatePostForm />
      </div>

      {isLoading && <p className="text-sm text-muted">Carregando feed...</p>}
      {isError && <p className="text-sm text-score-low">Não foi possível carregar o feed.</p>}

      {!isLoading && posts.length === 0 && (
        <p className="text-sm text-muted">
          Nenhum post por aqui ainda. Siga outros jogadores ou marque jogos na sua biblioteca pra começar.
        </p>
      )}

      <div className="columns-1 gap-4 sm:columns-2">
        {posts.map((post) => (
          <div key={post.id} className="mb-4 break-inside-avoid">
            <PostCard post={post} />
          </div>
        ))}
      </div>

      {hasNextPage && (
        <button
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
          className="mx-auto mt-4 block rounded-lg border border-border px-4 py-2 text-sm text-muted transition-colors hover:text-text disabled:opacity-60"
        >
          {isFetchingNextPage ? 'Carregando...' : 'Carregar mais'}
        </button>
      )}
    </div>
  )
}

function Sidebar() {
  const { data: user } = useCurrentUser()

  const statsQuery = useQuery({
    queryKey: ['profile-stats', user?.username],
    queryFn: () => getProfileStats(user!.username),
    enabled: Boolean(user?.username),
  })

  const libraryQuery = useQuery({
    queryKey: ['library', undefined],
    queryFn: () => getLibrary(),
  })

  const stats = statsQuery.data
  const recentGames = libraryQuery.data?.slice(0, 3) ?? []

  return (
    <aside className="flex flex-col gap-4">
      {/* Card de perfil */}
      <div className="rounded-panel border border-border bg-surface p-5 shadow-panel backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Link to="/perfil">
            <Avatar username={user?.username ?? '?'} avatarUrl={user?.avatarUrl} size={56} />
          </Link>
          <div className="min-w-0">
            <Link to="/perfil" className="font-display font-bold hover:text-accent">
              {user?.username}
            </Link>
            <p className="text-xs text-muted">aventura · narrativa</p>
          </div>
        </div>

        {stats && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { value: stats.zerados, label: 'Zerados' },
              { value: stats.jogando, label: 'Jogando' },
              { value: stats.queroJogar, label: 'Na mira' },
            ].map(({ value, label }) => (
              <div key={label} className="rounded-xl border border-border bg-surface-2 p-3 text-center">
                <strong className="block font-display text-xl font-bold">{value}</strong>
                <span className="font-mono text-[10px] uppercase tracking-wide text-muted">{label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Biblioteca recente */}
      {recentGames.length > 0 && (
        <div className="rounded-panel border border-border bg-surface p-5 shadow-panel backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-mono text-xs uppercase tracking-wide text-muted">Biblioteca</p>
            <Link to="/catalogo" className="text-xs text-accent hover:underline">
              ver tudo
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {recentGames.map((userGame) => (
              <div key={userGame.id} className="flex items-center gap-3">
                {userGame.game.coverUrl ? (
                  <img
                    src={resolveAssetUrl(userGame.game.coverUrl)}
                    alt={userGame.game.title}
                    className="h-14 w-14 flex-shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="h-14 w-14 flex-shrink-0 rounded-lg bg-badge-bg" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-text">{userGame.game.title}</p>
                  <p className="text-xs text-muted capitalize">{userGame.status?.toLowerCase().replace('_', ' ')}</p>
                </div>
                {userGame.rating != null && (
                  <span className="flex-shrink-0 rounded-full bg-badge-bg px-2 py-0.5 font-mono text-xs font-bold text-badge-text">
                    {userGame.rating}
                  </span>
                )}
                {userGame.favorite && !userGame.rating && (
                  <span className="flex-shrink-0 text-accent">❤</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Card de recomendação */}
      <div className="rounded-panel border border-border bg-surface p-5 shadow-panel backdrop-blur-sm">
        <p className="mb-3 font-mono text-xs uppercase tracking-wide text-muted">Recomendação</p>
        <blockquote className="border-l-2 border-accent pl-3 text-sm leading-relaxed text-muted">
          Explore a aba <strong className="text-text">Recomendados</strong> — o sistema aprende com seus jogos favoritos, zerados e avaliações pra sugerir o próximo.
        </blockquote>
        <Link
          to="/?tab=recomendados"
          className="mt-3 block text-xs text-accent hover:underline"
        >
          Ver recomendações →
        </Link>
      </div>
    </aside>
  )
}

export function FeedPage() {
  const [activeTab, setActiveTab] = useState<FeedTab>('amigos')

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      {/* Layout: feed (principal) + sidebar (direita, só desktop) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">

        {/* Feed principal */}
        <div>
          <div className="mb-4 flex gap-1 border-b border-border">
            <button
              onClick={() => setActiveTab('amigos')}
              className={`border-b-2 px-3 py-2 font-display text-sm font-bold transition-colors ${
                activeTab === 'amigos' ? 'border-accent text-text' : 'border-transparent text-muted hover:text-text'
              }`}
            >
              Amigos
            </button>
            <button
              onClick={() => setActiveTab('recomendados')}
              className={`border-b-2 px-3 py-2 font-display text-sm font-bold transition-colors ${
                activeTab === 'recomendados' ? 'border-accent text-text' : 'border-transparent text-muted hover:text-text'
              }`}
            >
              Recomendados
            </button>
          </div>

          {activeTab === 'amigos' ? <FriendsFeed /> : <RecommendationsTab />}
        </div>

        {/* Sidebar — só aparece em telas grandes */}
        <div className="hidden lg:block">
          <div className="sticky top-24">
            <Sidebar />
          </div>
        </div>
      </div>
    </div>
  )
}