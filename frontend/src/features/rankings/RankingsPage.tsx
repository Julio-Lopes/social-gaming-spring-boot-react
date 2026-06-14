import { IconDeviceGamepad2, IconMedal, IconTrophy } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { getRankings } from './rankingsApi'

const PODIUM = [
  { color: '#FFB23E', label: '1º' },
  { color: '#9aa3b2', label: '2º' },
  { color: '#C8791A', label: '3º' },
]

export function RankingsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['rankings'],
    queryFn: () => getRankings(20),
  })

  const top3 = data?.slice(0, 3) ?? []
  const rest = data?.slice(3) ?? []

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">

      {/* Hero */}
      <div className="mb-6 overflow-hidden rounded-panel border border-border bg-surface shadow-panel">
        <div
          className="flex items-end gap-4 px-6 py-8"
          style={{ background: 'linear-gradient(135deg, rgba(240,179,90,.25), rgba(30,41,59,.9))' }}
        >
          <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-score-mid/20 text-score-mid">
            <IconTrophy size={28} />
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted">rankings</p>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Hall da fama.</h1>
            <p className="mt-1 text-sm text-muted">Quem mais zerou jogos por aqui.</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 divide-x divide-border border-t border-border sm:grid-cols-3">
          <div className="p-4 text-center">
            <strong className="block font-display text-xl font-bold">{data?.length ?? 0}</strong>
            <span className="font-mono text-[10px] uppercase tracking-wide text-muted">Jogadores</span>
          </div>
          <div className="p-4 text-center">
            <strong className="block font-display text-xl font-bold">
              {data?.reduce((sum, e) => sum + e.completedGames, 0) ?? 0}
            </strong>
            <span className="font-mono text-[10px] uppercase tracking-wide text-muted">Jogos zerados</span>
          </div>
          <div className="hidden p-4 text-center sm:block">
            <strong className="block font-display text-xl font-bold">
              {data && data.length > 0
                ? (data.reduce((sum, e) => sum + (e.averageRating ?? 0), 0) / data.filter(e => e.averageRating).length || 0).toFixed(1)
                : '—'}
            </strong>
            <span className="font-mono text-[10px] uppercase tracking-wide text-muted">Nota média geral</span>
          </div>
        </div>
      </div>

      {isLoading && <p className="text-sm text-muted">Carregando ranking...</p>}
      {isError && <p className="text-sm text-score-low">Não foi possível carregar o ranking.</p>}
      {!isLoading && !isError && (data?.length ?? 0) === 0 && (
        <p className="text-sm text-muted">Ainda não há jogos zerados registrados.</p>
      )}

      {/* Pódio top 3 */}
      {top3.length > 0 && (
        <section className="mb-6">
          <p className="mb-3 font-mono text-xs uppercase tracking-wide text-muted">Pódio</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {top3.map((entry, index) => (
              <Link
                key={entry.user.username}
                to={`/perfil/${entry.user.username}`}
                className="group flex flex-col items-center gap-3 overflow-hidden rounded-panel border border-border bg-surface p-5 shadow-panel transition-transform hover:-translate-y-0.5"
                style={{ borderTopColor: PODIUM[index].color, borderTopWidth: 3 }}
              >
                <div className="relative">
                  <Avatar username={entry.user.username} avatarUrl={entry.user.avatarUrl} size={56} />
                  <span
                    className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white shadow"
                    style={{ background: PODIUM[index].color }}
                  >
                    {index + 1}
                  </span>
                </div>
                <div className="text-center">
                  <p className="font-display font-bold group-hover:text-accent">{entry.user.username}</p>
                  <p className="mt-0.5 font-mono text-xs text-muted">
                    <strong className="text-text">{entry.completedGames}</strong> zerados
                  </p>
                  {entry.averageRating != null && (
                    <p className="font-mono text-xs text-muted">
                      nota <strong className="text-text">{entry.averageRating.toFixed(1)}</strong>
                    </p>
                  )}
                </div>
                <IconMedal size={20} style={{ color: PODIUM[index].color }} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Lista restante */}
      {rest.length > 0 && (
        <section>
          <p className="mb-3 font-mono text-xs uppercase tracking-wide text-muted">Classificação geral</p>
          <div className="overflow-hidden rounded-panel border border-border bg-surface shadow-panel">
            <ol className="divide-y divide-border">
              {rest.map((entry, index) => (
                <li key={entry.user.username}>
                  <Link
                    to={`/perfil/${entry.user.username}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2"
                  >
                    <span className="w-8 flex-shrink-0 text-center font-mono text-sm text-muted">
                      #{index + 4}
                    </span>
                    <Avatar username={entry.user.username} avatarUrl={entry.user.avatarUrl} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold">{entry.user.username}</p>
                      <p className="text-xs text-muted">
                        <strong className="text-text">{entry.completedGames}</strong> zerados
                        {entry.averageRating != null && (
                          <> · nota média <strong className="text-text">{entry.averageRating.toFixed(1)}</strong></>
                        )}
                      </p>
                    </div>
                    <IconDeviceGamepad2 size={16} className="flex-shrink-0 text-muted" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  )
}