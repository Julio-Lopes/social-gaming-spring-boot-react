import { useQuery } from '@tanstack/react-query'
import { searchGames } from '../catalog/catalogApi'

export function useCommunityBanner(slug: string, name: string) {
  return useQuery({
    queryKey: ['community-banner', slug],
    queryFn: async () => {
      const games = await searchGames(name)
      const withCover = games.filter((g) => g.coverUrl)
      if (withCover.length === 0) return null
      const random = withCover[Math.floor(Math.random() * withCover.length)]
      return random.coverUrl as string
    },
    staleTime: 30 * 60 * 1000, // 30 min
    gcTime: 30 * 60 * 1000,
  })
}