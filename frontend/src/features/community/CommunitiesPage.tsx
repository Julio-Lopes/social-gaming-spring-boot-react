import { IconUsers } from '@tabler/icons-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getCommunities, joinCommunity, leaveCommunity } from './communityApi'
import { CommunityCard } from './CommunityCard'
import { useCommunityBanner } from './useCommunityBanner'

const FALLBACK_GRADIENT: Record<string, string> = {
  Gênero:    'linear-gradient(135deg, rgba(139,92,246,.7), rgba(30,41,59,.9))',
  Plataforma:'linear-gradient(135deg, rgba(16,185,129,.6), rgba(30,41,59,.9))',
}

function JoinedCard({ community }: { community: any }) {
  const bannerQuery = useCommunityBanner(community.slug, community.name)
  const bannerUrl = bannerQuery.data
  const fallback = FALLBACK_GRADIENT[community.tag ?? ''] ?? FALLBACK_GRADIENT['Gênero']

  return (
    <Link
      to={`/comunidades/${community.slug}`}
      className="group flex items-center overflow-hidden rounded-panel border border-border bg-surface shadow-panel transition-transform hover:-translate-y-0.5"
    >
      <div
        className="relative flex h-full w-20 flex-shrink-0 items-center justify-center self-stretch overflow-hidden"
        style={{ background: fallback }}
      >
        {bannerUrl && (
          <img src={bannerUrl} alt="" aria-hidden="true" className="h-full w-full object-cover opacity-40" />
        )}
        <IconUsers size={22} className="absolute text-white/80" />
      </div>
      <div className="min-w-0 flex-1 py-3 pr-4 pl-3">
        <p className="truncate font-display text-sm font-bold group-hover:text-accent">{community.name}</p>
        <p className="font-mono text-[10px] text-muted">
          <strong className="text-text">{community.membersCount}</strong> membros · {community.tag}
        </p>
      </div>
    </Link>
  )
}

export function CommunitiesPage() {
  const queryClient = useQueryClient()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['communities'],
    queryFn: getCommunities,
  })

  const joinMutation = useMutation({
    mutationFn: (slug: string) => joinCommunity(slug),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['communities'] }),
  })

  const leaveMutation = useMutation({
    mutationFn: (slug: string) => leaveCommunity(slug),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['communities'] }),
  })

  const joined = data?.filter((c) => c.joined) ?? []
  const all = data ?? []

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">

      {/* Hero */}
      <div className="mb-6 overflow-hidden rounded-panel border border-border bg-surface shadow-panel">
        <div
          className="flex items-end gap-4 px-6 py-8"
          style={{ background: 'linear-gradient(135deg, rgba(139,92,246,.4), rgba(30,41,59,.9))' }}
        >
          <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-accent/20 text-accent backdrop-blur-sm">
            <IconUsers size={28} />
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted">comunidades</p>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Encontre sua tribo.</h1>
            <p className="mt-1 text-sm text-muted">
              {joined.length > 0
                ? `Você participa de ${joined.length} comunidade${joined.length > 1 ? 's' : ''}.`
                : 'Entre em comunidades por gênero ou plataforma e converse em tempo real.'}
            </p>
          </div>
        </div>

        {/* Stats rápidos */}
        <div className="grid grid-cols-3 divide-x divide-border border-t border-border">
          <div className="p-4 text-center">
            <strong className="block font-display text-xl font-bold">{all.length}</strong>
            <span className="font-mono text-[10px] uppercase tracking-wide text-muted">Total</span>
          </div>
          <div className="p-4 text-center">
            <strong className="block font-display text-xl font-bold">{joined.length}</strong>
            <span className="font-mono text-[10px] uppercase tracking-wide text-muted">Participando</span>
          </div>
          <div className="p-4 text-center">
            <strong className="block font-display text-xl font-bold">
              {all.reduce((sum, c) => sum + c.membersCount, 0)}
            </strong>
            <span className="font-mono text-[10px] uppercase tracking-wide text-muted">Membros</span>
          </div>
        </div>
      </div>

      {isLoading && <p className="text-sm text-muted">Carregando comunidades...</p>}
      {isError && <p className="text-sm text-score-low">Não foi possível carregar as comunidades.</p>}

      {/* Minhas comunidades */}
      {joined.length > 0 && (
        <section className="mb-6">
          <p className="mb-3 font-mono text-xs uppercase tracking-wide text-muted">Participando</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {joined.map((community) => (
              <JoinedCard
                key={community.id}
                community={community}
              />
            ))}
          </div>
        </section>
      )}

      {/* Todas as comunidades */}
      <section>
        <p className="mb-3 font-mono text-xs uppercase tracking-wide text-muted">
          {joined.length > 0 ? 'Explorar' : 'Todas as comunidades'}
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {all.map((community) => (
            <CommunityCard
              key={community.id}
              community={community}
              onJoin={() => joinMutation.mutate(community.slug)}
              onLeave={() => leaveMutation.mutate(community.slug)}
              disabled={joinMutation.isPending || leaveMutation.isPending}
            />
          ))}
        </div>
      </section>
    </div>
  )
}