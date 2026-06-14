import type { InfiniteData, QueryClient } from '@tanstack/react-query'
import type { PageResponse } from '../../api/types'
import type { PostResponse } from './types'

const POST_LIST_QUERY_KEY_PREFIXES = ['feed', 'posts-search', 'user-posts']

export function updatePostInCaches(
  queryClient: QueryClient,
  postId: string,
  updater: (post: PostResponse) => PostResponse,
): void {
  for (const keyPrefix of POST_LIST_QUERY_KEY_PREFIXES) {
    queryClient.setQueriesData<InfiniteData<PageResponse<PostResponse>>>({ queryKey: [keyPrefix] }, (data) => {
      if (!data) {
        return data
      }

      return {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          content: page.content.map((post) => (post.id === postId ? updater(post) : post)),
        })),
      }
    })
  }
}