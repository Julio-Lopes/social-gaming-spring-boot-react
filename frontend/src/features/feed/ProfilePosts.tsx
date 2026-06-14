import { useInfiniteQuery } from '@tanstack/react-query'
import { getUserPosts } from './feedApi'
import { PostCard } from './PostCard'

interface ProfilePostsProps {
  username: string
}

export function ProfilePosts({ username }: ProfilePostsProps) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError } = useInfiniteQuery({
    queryKey: ['user-posts', username],
    queryFn: ({ pageParam }) => getUserPosts(username, pageParam, 20),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
  })

  const posts = data?.pages.flatMap((page) => page.content) ?? []

  return (
    <div>
      {isLoading && <p className="text-sm text-muted">Carregando posts...</p>}
      {isError && <p className="text-sm text-score-low">Não foi possível carregar os posts.</p>}
      {!isLoading && posts.length === 0 && <p className="text-sm text-muted">Nenhum post ainda.</p>}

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