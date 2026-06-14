import { Link } from 'react-router-dom'
import { useCommunityBanner } from './useCommunityBanner'
import type { CommunityResponse } from './types'

const FALLBACK_GRADIENT: Record<string, string> = {
  Gênero:    'linear-gradient(135deg, rgba(139,92,246,.7), rgba(30,41,59,.9))',
  Plataforma:'linear-gradient(135deg, rgba(16,185,129,.6), rgba(30,41,59,.9))',
}

interface CommunityCardProps {
  community: CommunityResponse
  onJoin: () => void
  onLeave: () => void
  disabled?: boolean
}

export function CommunityCard({ community, onJoin, onLeave, disabled }: CommunityCardProps) {
  const bannerQuery = useCommunityBanner(community.slug, community.name)
  const bannerUrl = bannerQuery.data
  const fallback = FALLBACK_GRADIENT[community.tag ?? ''] ?? FALLBACK_GRADIENT['Gênero']

  return (
    <div className="flex flex-col overflow-hidden rounded-panel border border-border bg-surface shadow-panel transition-transform hover:-translate-y-0.5">
      {/* Banner dinâmico */}
      <div
        className="relative h-24 overflow-hidden"
        style={{ background: fallback }}
      >
        {bannerUrl && (
          <img
            src={bannerUrl}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover opacity-40 transition-opacity duration-500"
          />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/80 backdrop-blur-sm">
          {community.tag}
        </span>
        {community.joined && (
          <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-score-high shadow-[0_0_6px_var(--color-score-high)]" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <Link
          to={`/comunidades/${community.slug}`}
          className="font-display text-base font-bold hover:text-accent"
        >
          {community.name}
        </Link>
        {community.description && (
          <p className="mt-1 line-clamp-2 text-sm text-muted">{community.description}</p>
        )}

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-xs text-muted">
            <strong className="text-text">{community.membersCount}</strong> membros
          </span>
          <button
            onClick={() => community.joined ? onLeave() : onJoin()}
            disabled={disabled}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-opacity disabled:opacity-60 ${
              community.joined
                ? 'border border-border text-muted hover:text-text'
                : 'bg-accent text-accent-contrast'
            }`}
          >
            {community.joined ? 'Sair' : 'Entrar'}
          </button>
        </div>
      </div>
    </div>
  )
}