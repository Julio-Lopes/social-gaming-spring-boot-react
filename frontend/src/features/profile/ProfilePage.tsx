import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { resolveAssetUrl } from '../../utils/resolveAssetUrl'
import { formatRelativeTime } from '../../utils/formatRelativeTime'
import { getLibraryByUsername } from '../catalog/catalogApi'
import { ProfileLibraryGrid } from '../catalog/ProfileLibraryGrid'
import { ProfilePosts } from '../feed/ProfilePosts'
import { TwitchConnect } from '../twitch/TwitchConnect'
import { EditProfileForm } from './EditProfileForm'
import {
  followUser,
  getFollowCounts,
  getFollowing,
  getMe,
  getProfileStats,
  getPublicProfile,
  unfollowUser,
} from './profileApi'

type ProfileTab = 'atividade' | 'favoritos' | 'generos' | 'biblioteca'

export function ProfilePage() {
  const { username: usernameParam } = useParams<{ username?: string }>()
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const [isEditing, setIsEditing] = useState(false)
  const [activeTab, setActiveTab] = useState<ProfileTab>('atividade')

  const twitchResult = searchParams.get('twitch')

  const meQuery = useQuery({ queryKey: ['me'], queryFn: getMe })
  const isOwnProfile = !usernameParam || usernameParam === meQuery.data?.username
  const username = usernameParam ?? meQuery.data?.username

  const publicProfileQuery = useQuery({
    queryKey: ['profile', usernameParam],
    queryFn: () => getPublicProfile(usernameParam as string),
    enabled: Boolean(usernameParam) && !isOwnProfile,
  })

  const statsQuery = useQuery({
    queryKey: ['profile-stats', username],
    queryFn: () => getProfileStats(username as string),
    enabled: Boolean(username),
  })

  const followCountsQuery = useQuery({
    queryKey: ['follow-counts', username],
    queryFn: () => getFollowCounts(username as string),
    enabled: Boolean(username),
  })

  const followingQuery = useQuery({
    queryKey: ['following', meQuery.data?.username],
    queryFn: () => getFollowing(meQuery.data!.username),
    enabled: Boolean(meQuery.data?.username) && !isOwnProfile,
  })

  const libraryQuery = useQuery({
    queryKey: ['profile-library-full', username],
    queryFn: () => getLibraryByUsername(username as string),
    enabled: Boolean(username),
  })

  const isFollowing = followingQuery.data?.some((f) => f.username === username) ?? false

  const followMutation = useMutation({
    mutationFn: () => (isFollowing ? unfollowUser(username as string) : followUser(username as string)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['following', meQuery.data?.username] })
      queryClient.invalidateQueries({ queryKey: ['follow-counts', username] })
    },
  })

  if (meQuery.isLoading || (!isOwnProfile && publicProfileQuery.isLoading)) {
    return <div className="mx-auto max-w-4xl p-6 text-sm text-muted">Carregando perfil...</div>
  }

  const profile = isOwnProfile ? meQuery.data : publicProfileQuery.data
  if (!profile || !username) {
    return <div className="mx-auto max-w-4xl p-6 text-sm text-score-low">Perfil não encontrado.</div>
  }

  const stats = statsQuery.data
  const followCounts = followCountsQuery.data
  const library = libraryQuery.data ?? []
  const favorites = library.filter((g) => g.favorite)
  const recent = library.slice(0, 3)

  // Pega um favorito aleatório pra usar como banner
  const bannerGame = favorites.length > 0
    ? favorites[Math.floor(Math.random() * favorites.length)]
    : null
  const bannerUrl = bannerGame?.game.coverUrl ? resolveAssetUrl(bannerGame.game.coverUrl) : null

  // Bio derivada ou do campo bio
  const genreTags = stats?.genreDistribution?.slice(0, 5).map((g) => g.genre) ?? []

  const TABS: { key: ProfileTab; label: string }[] = [
    { key: 'atividade', label: 'Atividade' },
    { key: 'favoritos', label: 'Favoritos' },
    { key: 'generos', label: 'Top gêneros' },
    { key: 'biblioteca', label: 'Biblioteca' },
  ]

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">

      {/* ── Hero panel: banner + avatar sobreposto ── */}
      <div className="overflow-hidden rounded-panel border border-border bg-surface shadow-panel">

      {/* Banner */}
      <div
        className="relative h-36 overflow-hidden sm:h-52"
        style={{ background: 'linear-gradient(135deg, rgba(139,92,246,.75), rgba(30,41,59,.9))' }}
      >
        {bannerUrl ? (
          <img
            src={bannerUrl}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover opacity-40"
          />
        ) : profile.avatarUrl && (
          <img
            src={resolveAssetUrl(profile.avatarUrl)}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover opacity-20 mix-blend-screen"
          />
        )}
        {bannerGame && (
          <span className="absolute bottom-2 right-3 rounded-full bg-black/40 px-2.5 py-1 font-mono text-[10px] text-white/70 backdrop-blur-sm">
            {bannerGame.game.title}
          </span>
        )}
      </div>

      {/* Avatar sobreposto + nome + ações */}
      <div className="relative px-5 pb-5">
        {/* Avatar — posicionado absolutamente pra sobrepor o banner */}
        <div className="absolute -top-12 left-5 sm:-top-14">
          {profile.avatarUrl ? (
            <img
              src={resolveAssetUrl(profile.avatarUrl)}
              alt={profile.username}
              className="h-24 w-24 rounded-2xl border-2 border-surface object-cover shadow-panel sm:h-28 sm:w-28"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-surface bg-badge-bg font-display text-4xl font-bold text-badge-text shadow-panel sm:h-28 sm:w-28">
              {profile.username.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {/* Espaço pro avatar não sobrepor o texto */}
        <div className="flex items-start justify-between pt-14 sm:pt-16">
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{profile.username}</h1>
            <p className="mt-1 text-sm text-muted">
              {profile.bio ?? 'jogador de narrativa, aventura e drama'}
            </p>
            {followCounts && (
              <p className="mt-1.5 text-xs text-muted">
                <strong className="text-text">{followCounts.followers}</strong> seguidores
                {' · '}
                <strong className="text-text">{followCounts.following}</strong> seguindo
                {stats?.averageRating != null && (
                  <> · nota média <strong className="text-text">{stats.averageRating.toFixed(1)}</strong></>
                )}
              </p>
            )}
          </div>

          <div className="ml-3 flex flex-shrink-0 gap-2 pt-1">
            {isOwnProfile ? (
              <button
                onClick={() => setIsEditing((v) => !v)}
                className="rounded-xl border border-border bg-transparent px-4 py-2 text-sm font-bold text-text transition-colors hover:bg-surface-2"
              >
                {isEditing ? 'Cancelar' : 'Editar perfil'}
              </button>
            ) : (
              <button
                onClick={() => followMutation.mutate()}
                disabled={followMutation.isPending}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition-opacity disabled:opacity-60 ${
                  isFollowing
                    ? 'border border-border text-muted hover:text-text'
                    : 'bg-accent text-accent-contrast'
                }`}
              >
                {isFollowing ? 'Seguindo' : 'Seguir'}
              </button>
            )}
          </div>
        </div>
      </div>

        {/* Editar perfil inline */}
        {isEditing && isOwnProfile && meQuery.data && (
          <div className="border-t border-border px-5 py-4">
            <EditProfileForm profile={meQuery.data} onClose={() => setIsEditing(false)} />
          </div>
        )}

        {/* Feedback Twitch */}
        {twitchResult === 'success' && (
          <div className="border-t border-border px-5 py-3">
            <p className="rounded-lg bg-badge-bg px-3 py-2 text-sm text-badge-text">Conta Twitch conectada!</p>
          </div>
        )}
        {twitchResult === 'error' && (
          <div className="border-t border-border px-5 py-3">
            <p className="rounded-lg bg-bg px-3 py-2 text-sm text-score-low">Falha ao conectar Twitch. Tente novamente.</p>
          </div>
        )}

        {/* Stats em 4 colunas */}
        {stats && (
          <div className="grid grid-cols-2 gap-2 border-t border-border px-5 py-4 sm:grid-cols-4">
            {[
              { value: stats.zerados,    label: 'Zerados' },
              { value: stats.jogando,    label: 'Jogando' },
              { value: stats.queroJogar, label: 'Wishlist' },
              { value: stats.favoritos,  label: 'Favoritos' },
            ].map(({ value, label }) => (
              <div key={label} className="rounded-xl border border-border bg-surface-2 p-3 text-center">
                <strong className="block font-display text-2xl font-bold">{value}</strong>
                <span className="font-mono text-[10px] uppercase tracking-wide text-muted">{label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Bio + Tags */}
        <div className="grid grid-cols-1 gap-3 border-t border-border px-5 py-4 sm:grid-cols-[1.2fr_.8fr]">
          <div className="rounded-xl border border-border bg-surface-2 p-4">
            <p className="mb-2 font-mono text-xs uppercase tracking-wide text-muted">Sobre</p>
            <p className="text-sm leading-relaxed text-muted">
              {profile.bio ?? 'Curte jogos com peso emocional, escolhas difíceis e atmosfera marcante.'}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface-2 p-4">
            <p className="mb-2 font-mono text-xs uppercase tracking-wide text-muted">Tags</p>
            <div className="flex flex-wrap gap-2">
              {genreTags.length > 0
                ? genreTags.map((tag) => (
                    <span key={tag} className="rounded-full bg-badge-bg px-3 py-1 text-xs font-bold text-badge-text">
                      {tag}
                    </span>
                  ))
                : <span className="text-sm text-muted">Adicione jogos para ver seus gêneros favoritos</span>
              }
            </div>
          </div>
        </div>

        {/* Twitch (só no próprio perfil) */}
        {isOwnProfile && (
          <div className="border-t border-border px-5 py-4">
            <TwitchConnect />
          </div>
        )}
      </div>

      {/* ── Grid: atividade + favoritos + conquistas + top gêneros ── */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

        {/* Atividade recente */}
        <div className="rounded-panel border border-border bg-surface p-5 shadow-panel">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-mono text-xs uppercase tracking-wide text-muted">Atividade recente</p>
            <span className="text-xs text-muted">feed pessoal</span>
          </div>
          <div className="flex flex-col divide-y divide-border">
            {recent.length === 0 && <p className="text-sm text-muted">Nenhuma atividade ainda.</p>}
            {recent.map((ug) => (
              <div key={ug.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-text">{ug.game.title}</p>
                  <p className="text-xs text-muted">
                    {ug.rating != null ? `nota ${ug.rating}` : ug.status.toLowerCase().replace('_', ' ')}
                    {ug.updatedAt && ` · ${formatRelativeTime(ug.updatedAt)}`}
                  </p>
                </div>
                <span className="flex-shrink-0 rounded-full bg-badge-bg px-2.5 py-1 font-mono text-xs font-bold text-badge-text">
                  {ug.status === 'ZERADO' ? 'concluído' : ug.status === 'JOGANDO' ? 'em andamento' : 'na mira'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Favoritos */}
        <div className="rounded-panel border border-border bg-surface p-5 shadow-panel">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-mono text-xs uppercase tracking-wide text-muted">Favoritos</p>
            <span className="text-xs text-muted">coleção</span>
          </div>
          <div className="flex flex-col divide-y divide-border">
            {favorites.length === 0 && <p className="text-sm text-muted">Nenhum favorito ainda.</p>}
            {favorites.slice(0, 4).map((ug) => (
              <div key={ug.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                {ug.game.coverUrl ? (
                  <img
                    src={resolveAssetUrl(ug.game.coverUrl)}
                    alt={ug.game.title}
                    className="h-16 w-16 flex-shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <div className="h-16 w-16 flex-shrink-0 rounded-xl bg-surface-2" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold">{ug.game.title}</p>
                  <p className="truncate text-xs text-muted">{ug.game.genres ?? '—'}</p>
                </div>
                <span className="flex-shrink-0 rounded-full bg-badge-bg px-2.5 py-1 font-mono text-xs font-bold text-badge-text">
                  {ug.rating != null ? ug.rating : '❤'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Conquistas */}
        <div className="rounded-panel border border-border bg-surface p-5 shadow-panel">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-mono text-xs uppercase tracking-wide text-muted">Conquistas</p>
            <span className="text-xs text-muted">histórico</span>
          </div>
          <div className="flex flex-col gap-3">
            {stats && stats.zerados >= 3 && (
              <div className="rounded-xl border border-border bg-surface-2 p-4">
                <p className="font-display text-sm font-bold">Conquista de sessão</p>
                <p className="mt-1 text-sm text-muted">Fechou {stats.zerados} jogos e possui nota média de {stats.averageRating?.toFixed(1) ?? '—'}.</p>
              </div>
            )}
            {stats && stats.favoriteGenre && (
              <div className="rounded-xl border border-border bg-surface-2 p-4">
                <p className="font-display text-sm font-bold">Estilo de jogador</p>
                <p className="mt-1 text-sm text-muted">Preferência clara por {stats.favoriteGenre} e jogos com direção artística forte.</p>
              </div>
            )}
            {(!stats || (stats.zerados < 3 && !stats.favoriteGenre)) && (
              <p className="text-sm text-muted">Continue jogando para desbloquear conquistas.</p>
            )}
          </div>
        </div>

        {/* Top gêneros */}
        <div className="rounded-panel border border-border bg-surface p-5 shadow-panel">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-mono text-xs uppercase tracking-wide text-muted">Top gêneros</p>
            <span className="text-xs text-muted">resumo</span>
          </div>
          {stats && stats.genreDistribution.length > 0 ? (
            <div className="flex flex-col gap-3">
              {stats.genreDistribution.slice(0, 4).map((entry, index) => (
                <div key={entry.genre} className="rounded-xl border border-border bg-surface-2 p-3">
                  <p className="font-display text-sm font-bold">{index + 1}. {entry.genre}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 rounded-full bg-border">
                      <div
                        className="h-1.5 rounded-full bg-accent"
                        style={{ width: `${Math.round((entry.count / stats.genreDistribution[0].count) * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs text-muted">{entry.count}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">Adicione jogos para ver seus gêneros favoritos.</p>
          )}
        </div>
      </div>

      {/* ── Abas: Posts + Biblioteca ── */}
      <div className="mt-4">
        <div className="flex gap-1 border-b border-border">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`border-b-2 px-3 py-2 font-display text-sm font-bold transition-colors ${
                activeTab === key ? 'border-accent text-text' : 'border-transparent text-muted hover:text-text'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4">
          {activeTab === 'atividade' && <ProfilePosts username={username} />}
          {activeTab === 'favoritos' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {favorites.length === 0 && <p className="text-sm text-muted">Nenhum favorito ainda.</p>}
              {favorites.map((ug) => (
                <div key={ug.id} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3">
                  {ug.game.coverUrl ? (
                    <img src={resolveAssetUrl(ug.game.coverUrl)} alt={ug.game.title} className="h-16 w-16 flex-shrink-0 rounded-lg object-cover" />
                  ) : (
                    <div className="h-16 w-16 flex-shrink-0 rounded-lg bg-surface-2" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold">{ug.game.title}</p>
                    <p className="text-xs text-muted">{ug.game.genres}</p>
                    {ug.rating != null && <p className="mt-0.5 font-mono text-xs text-badge-text">nota {ug.rating}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
          {activeTab === 'generos' && stats && (
            <div className="flex flex-col gap-3">
              {stats.genreDistribution.map((entry, index) => (
                <div key={entry.genre} className="rounded-xl border border-border bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-display font-bold">{index + 1}. {entry.genre}</p>
                    <span className="font-mono text-xs text-muted">{entry.count} jogos</span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-border">
                    <div
                      className="h-2 rounded-full bg-accent"
                      style={{ width: `${Math.round((entry.count / stats.genreDistribution[0].count) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
          {activeTab === 'biblioteca' && <ProfileLibraryGrid username={username} />}
        </div>
      </div>
    </div>
  )
}