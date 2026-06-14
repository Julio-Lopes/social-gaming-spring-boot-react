import { IconCheck, IconDeviceGamepad2, IconHeart, IconPlayerPlay, IconX } from '@tabler/icons-react'
import type { FollowCountsResponse, ProfileStatsResponse } from './types'

interface ProfileStatsProps {
  stats: ProfileStatsResponse
  followCounts: FollowCountsResponse
}

export function ProfileStats({ stats, followCounts }: ProfileStatsProps) {
  const items = [
    { label: 'Zerados', value: stats.zerados, icon: IconCheck },
    { label: 'Jogando', value: stats.jogando, icon: IconPlayerPlay },
    { label: 'Quero jogar', value: stats.queroJogar, icon: IconDeviceGamepad2 },
    { label: 'Abandonados', value: stats.abandonados, icon: IconX },
    { label: 'Favoritos', value: stats.favoritos, icon: IconHeart },
  ]

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {items.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-border bg-surface p-3 text-center">
            <Icon size={18} className="mx-auto mb-1 text-accent" />
            <p className="font-display text-lg font-bold">{value}</p>
            <p className="text-xs text-muted">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted">
        <span>
          <strong className="text-text">{followCounts.followers}</strong> seguidores
        </span>
        <span>
          <strong className="text-text">{followCounts.following}</strong> seguindo
        </span>
        {stats.favoriteGenre && (
          <span>
            Gênero favorito: <strong className="text-text">{stats.favoriteGenre}</strong>
          </span>
        )}
      </div>
    </div>
  )
}