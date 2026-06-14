import { IconDeviceGamepad2, IconHeartFilled, IconPencil } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { resolveAssetUrl } from '../../utils/resolveAssetUrl'
import { useCurrentUser } from '../profile/useCurrentUser'
import { getProfileStats } from '../profile/profileApi'
import { getLibrary } from './catalogApi'
import { LibraryGameModal } from './LibraryGameModal'
import { SearchTab } from './SearchTab'
import { STATUS_LABELS } from './statusLabels'
import type { GameStatus, UserGameResponse } from './types'

// ─── Filtros ───────────────────────────────────────────────
const FILTERS: Array<{ value: GameStatus | 'ALL'; label: string }> = [
  { value: 'ALL',        label: 'Todos' },
  { value: 'JOGANDO',    label: 'Jogando' },
  { value: 'ZERADO',     label: 'Zerados' },
  { value: 'QUERO_JOGAR',label: 'Quero jogar' },
  { value: 'ABANDONADO', label: 'Abandonados' },
]

// ─── Gradientes por status ──────────────────────────────────
const HIGHLIGHT_GRADIENT: Record<string, string> = {
  ZERADO:     'linear-gradient(135deg, rgba(139,92,246,.85), rgba(30,41,59,.95))',
  JOGANDO:    'linear-gradient(135deg, rgba(16,185,129,.78), rgba(30,41,59,.95))',
  QUERO_JOGAR:'linear-gradient(135deg, rgba(59,130,246,.78), rgba(30,41,59,.95))',
  ABANDONADO: 'linear-gradient(135deg, rgba(100,116,139,.78), rgba(30,41,59,.95))',
}

// ─── Card de destaque (span 2 colunas) ─────────────────────
function HighlightCard({ userGame, onEdit }: { userGame: UserGameResponse; onEdit: () => void }) {
  const gradient = HIGHLIGHT_GRADIENT[userGame.status] ?? HIGHLIGHT_GRADIENT.ZERADO

  return (
    <article
      onClick={onEdit}
      className="col-span-2 cursor-pointer overflow-hidden rounded-panel border border-border shadow-panel transition-transform hover:-translate-y-1"
    >
      <div className="grid min-h-48 grid-cols-2" style={{ background: gradient }}>
        {/* Capa */}
        <div className="relative overflow-hidden">
          {userGame.game.coverUrl ? (
            <img
              src={resolveAssetUrl(userGame.game.coverUrl)}
              alt={userGame.game.title}
              className="h-full w-full object-cover opacity-50 transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-bg/30">
              <IconDeviceGamepad2 size={48} className="text-muted" />
            </div>
          )}
        </div>

        {/* Texto */}
        <div className="flex flex-col justify-end p-5">
          <span className="mb-2 self-start rounded-full bg-black/30 px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
            {STATUS_LABELS[userGame.status]}
          </span>
          <h4 className="font-display text-2xl font-bold text-white">{userGame.game.title}</h4>
          <p className="mt-1 text-sm text-white/70">
            {userGame.game.genres}
            {userGame.rating != null && ` · Nota ${userGame.rating}`}
            {userGame.favorite && ' · ❤'}
          </p>
        </div>
      </div>
    </article>
  )
}

// ─── Card pequeno ───────────────────────────────────────────
function SmallCard({ userGame, onEdit }: { userGame: UserGameResponse; onEdit: () => void }) {
  return (
    <article
      onClick={onEdit}
      className="cursor-pointer overflow-hidden rounded-panel border border-border bg-surface shadow-panel transition-transform hover:-translate-y-1"
    >
      <div className="relative h-44 overflow-hidden">
        {userGame.game.coverUrl ? (
          <img
            src={resolveAssetUrl(userGame.game.coverUrl)}
            alt={userGame.game.title}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface-2">
            <IconDeviceGamepad2 size={32} className="text-muted" />
          </div>
        )}
        {userGame.favorite && (
          <IconHeartFilled size={14} className="absolute right-2.5 top-2.5 text-accent drop-shadow" />
        )}
      </div>
      <div className="p-3">
        <p className="truncate font-display text-sm font-bold">{userGame.game.title}</p>
        <p className="truncate text-xs text-muted">{userGame.game.genres ?? STATUS_LABELS[userGame.status]}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="rounded-full bg-badge-bg px-2 py-0.5 font-mono text-xs font-bold text-badge-text">
            {userGame.rating != null ? userGame.rating : STATUS_LABELS[userGame.status]}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); onEdit() }}
            className="text-muted hover:text-text"
            aria-label="Editar"
          >
            <IconPencil size={14} />
          </button>
        </div>
      </div>
    </article>
  )
}

// ─── Página principal ───────────────────────────────────────
type PageTab = 'library' | 'search'

export function CatalogPage() {
  const [tab, setTab] = useState<PageTab>('library')
  const [filter, setFilter] = useState<GameStatus | 'ALL'>('ALL')
  const [editing, setEditing] = useState<UserGameResponse | null>(null)

  const { data: user } = useCurrentUser()

  const statsQuery = useQuery({
    queryKey: ['profile-stats', user?.username],
    queryFn: () => getProfileStats(user!.username),
    enabled: Boolean(user?.username),
  })

  const libraryQuery = useQuery({
    queryKey: ['library', filter],
    queryFn: () => getLibrary(filter === 'ALL' ? undefined : filter),
  })

  const stats = statsQuery.data
  const games = libraryQuery.data ?? []

  // Dois primeiros viram highlights, restantes ficam pequenos
  const highlights = games.slice(0, 2)
  const small = games.slice(2)

  // Último concluído e em andamento para o hero-side
  const lastCompleted = games.find(g => g.status === 'ZERADO')
  const playing = games.find(g => g.status === 'JOGANDO')

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">

      {/* ── Hero ── */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-[1.2fr_.8fr]">

        {/* Painel esquerdo */}
        <div className="rounded-panel border border-border bg-surface p-6 shadow-panel backdrop-blur-sm">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">biblioteca</p>
          <h1 className="mt-2 font-display text-2xl font-bold">Organize, acompanhe e destaque sua coleção.</h1>
          <p className="mt-1 text-sm text-muted">Catálogo com foco em progresso, nota, favoritos e jornada pessoal.</p>

          {/* Filtros */}
          <div className="mt-4 flex flex-wrap gap-2">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  filter === value
                    ? 'bg-badge-bg text-badge-text'
                    : 'border border-border text-muted hover:text-text'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Stats */}
          {stats && (
            <div className="mt-4 grid grid-cols-4 gap-2">
              {[
                { value: stats.zerados,    label: 'Zerados' },
                { value: stats.jogando,    label: 'Jogando' },
                { value: stats.queroJogar, label: 'Wishlist' },
                { value: stats.favoritos,  label: 'Favoritos' },
              ].map(({ value, label }) => (
                <div key={label} className="rounded-xl border border-border bg-surface-2 p-3">
                  <strong className="block font-display text-2xl font-bold">{value}</strong>
                  <span className="font-mono text-[10px] uppercase tracking-wide text-muted">{label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Painel direito */}
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-border bg-surface p-4 shadow-panel backdrop-blur-sm">
            <p className="text-xs font-medium text-muted">Último concluído</p>
            <p className="mt-1 text-sm text-text">
              {lastCompleted
                ? `${lastCompleted.game.title}${lastCompleted.rating != null ? ` · nota ${lastCompleted.rating}` : ''}`
                : 'Nenhum jogo zerado ainda'}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4 shadow-panel backdrop-blur-sm">
            <p className="text-xs font-medium text-muted">Em andamento</p>
            <p className="mt-1 text-sm text-text">
              {playing ? playing.game.title : 'Nenhum jogo em andamento'}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4 shadow-panel backdrop-blur-sm">
            <p className="text-xs font-medium text-muted">Meta da semana</p>
            <p className="mt-1 text-sm text-text">Fechar 1 jogo e escrever uma review.</p>
          </div>
        </div>
      </div>

      {/* ── Abas ── */}
      <div className="mb-4 flex gap-1 border-b border-border">
        <button
          onClick={() => setTab('library')}
          className={`border-b-2 px-3 py-2 font-display text-sm font-bold transition-colors ${
            tab === 'library' ? 'border-accent text-text' : 'border-transparent text-muted hover:text-text'
          }`}
        >
          Minha biblioteca
        </button>
        <button
          onClick={() => setTab('search')}
          className={`border-b-2 px-3 py-2 font-display text-sm font-bold transition-colors ${
            tab === 'search' ? 'border-accent text-text' : 'border-transparent text-muted hover:text-text'
          }`}
        >
          Buscar jogos
        </button>
      </div>

      {tab === 'search' ? (
        <SearchTab />
      ) : (
        <>
          {libraryQuery.isLoading && <p className="text-sm text-muted">Carregando biblioteca...</p>}
          {!libraryQuery.isLoading && games.length === 0 && (
            <p className="text-sm text-muted">Nenhum jogo nessa categoria ainda. Use a aba "Buscar jogos" para adicionar.</p>
          )}

          {games.length > 0 && (
            <>
              {/* Destaques */}
              {highlights.length > 0 && (
                <section className="mb-6">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="font-mono text-xs uppercase tracking-wide text-muted">Destaques</p>
                    <span className="text-xs text-muted">curadoria</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {highlights.map(g => (
                      <HighlightCard key={g.id} userGame={g} onEdit={() => setEditing(g)} />
                    ))}
                  </div>
                </section>
              )}

              {/* Grid pequeno */}
              {small.length > 0 && (
                <section>
                  <p className="mb-3 font-mono text-xs uppercase tracking-wide text-muted">Coleção completa</p>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {small.map(g => (
                      <SmallCard key={g.id} userGame={g} onEdit={() => setEditing(g)} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </>
      )}

      {editing && <LibraryGameModal userGame={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}