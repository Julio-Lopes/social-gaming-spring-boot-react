import {
  IconHeart,
  IconHeartFilled,
  IconMessageCircle,
  IconPlayerPlay,
  IconStar,
  IconTrophy,
} from '@tabler/icons-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { formatRelativeTime } from '../../utils/formatRelativeTime'
import { resolveAssetUrl } from '../../utils/resolveAssetUrl'
import { getActivityPhrase } from './activityText'
import { addComment, getComments, likePost, unlikePost } from './feedApi'
import { updatePostInCaches } from './postCache'
import type { ActivityType, PostResponse } from './types'

interface PostCardProps {
  post: PostResponse
}

const ACTIVITY_ACCENT: Record<ActivityType, string> = {
  completed: 'var(--color-score-high)',
  rated: 'var(--color-score-mid)',
  added_favorite: 'var(--color-accent)',
  started_playing: 'var(--color-border)',
}

const ACTIVITY_ICON: Record<ActivityType, typeof IconTrophy> = {
  completed: IconTrophy,
  rated: IconStar,
  added_favorite: IconHeartFilled,
  started_playing: IconPlayerPlay,
}

function getScoreColor(rating: number): string {
  if (rating >= 8) return 'var(--color-score-high)'
  if (rating >= 5) return 'var(--color-score-mid)'
  return 'var(--color-score-low)'
}

export function PostCard({ post }: PostCardProps) {
  const queryClient = useQueryClient()
  const [showComments, setShowComments] = useState(false)
  const [commentText, setCommentText] = useState('')

  const likeMutation = useMutation({
    mutationFn: () => (post.likedByMe ? unlikePost(post.id) : likePost(post.id)),
    onMutate: () => {
      updatePostInCaches(queryClient, post.id, (current) => ({
        ...current,
        likedByMe: !current.likedByMe,
        likesCount: current.likedByMe ? Math.max(0, current.likesCount - 1) : current.likesCount + 1,
      }))
    },
    onError: () => {
      // Reverte em caso de erro, voltando ao estado real do servidor.
      updatePostInCaches(queryClient, post.id, (current) => ({
        ...current,
        likedByMe: post.likedByMe,
        likesCount: post.likesCount,
      }))
    },
  })

  const commentsQuery = useQuery({
    queryKey: ['comments', post.id],
    queryFn: () => getComments(post.id),
    enabled: showComments,
  })

  const addCommentMutation = useMutation({
    mutationFn: () => addComment(post.id, { content: commentText.trim() }),
    onSuccess: () => {
      setCommentText('')
      queryClient.invalidateQueries({ queryKey: ['comments', post.id] })
      updatePostInCaches(queryClient, post.id, (current) => ({
        ...current,
        commentsCount: current.commentsCount + 1,
      }))
    },
  })

  const handleAddComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!commentText.trim()) {
      return
    }

    addCommentMutation.mutate()
  }

  return (
    <article
      className="rounded-panel border border-border bg-surface p-4 shadow-panel backdrop-blur-sm"
      style={
        post.type === 'ACTIVITY' && post.activityType
          ? {
              borderLeftColor:
                post.activityType === 'rated' && post.rating !== null
                  ? getScoreColor(post.rating)
                  : ACTIVITY_ACCENT[post.activityType],
              borderLeftWidth: '3px',
            }
          : undefined
      }
    >
      <header className="flex items-center gap-3">
        <Avatar username={post.author.username} avatarUrl={post.author.avatarUrl} />
        <div className="flex min-w-0 flex-col">
          <Link
            to={`/perfil/${post.author.username}`}
            className="truncate font-display text-sm font-bold hover:text-accent"
          >
            {post.author.username}
          </Link>
          <span className="font-mono text-xs uppercase tracking-wide text-muted">{formatRelativeTime(post.createdAt)}</span>
        </div>
      </header>

      <div className="mt-3">
        {post.type === 'ACTIVITY' &&
          post.activityType &&
          post.game &&
          (() => {
            const Icon = ACTIVITY_ICON[post.activityType]
            const accent =
              post.activityType === 'rated' && post.rating !== null
                ? getScoreColor(post.rating)
                : ACTIVITY_ACCENT[post.activityType]

            return (
              <>
                <div className="flex items-center gap-2">
                  {post.game.coverUrl && (
                    <img
                      src={post.game.coverUrl}
                      alt={post.game.title}
                      className="h-10 w-10 flex-shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted">
                    <Icon size={14} className="flex-shrink-0" style={{ color: accent }} />
                    <span className="font-medium text-text">{post.author.username}</span>{' '}
                    {getActivityPhrase(post.activityType)}{' '}
                    <span className="truncate font-medium text-text">{post.game.title}</span>
                  </p>
                </div>

                {post.activityType === 'rated' && post.rating !== null && (
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-border p-3">
                    <div
                      className="flex flex-shrink-0 flex-col items-center justify-center rounded-lg px-3 py-1.5"
                      style={{
                        color: accent,
                        backgroundColor: `color-mix(in srgb, ${accent} 15%, transparent)`,
                      }}
                    >
                      <span className="font-display text-2xl font-bold leading-none">{post.rating}</span>
                      <span className="font-mono text-[10px] uppercase tracking-wide">/10</span>
                    </div>
                    {post.review && <p className="line-clamp-4 text-sm text-text">{post.review}</p>}
                  </div>
                )}
              </>
            )
          })()}

        {post.content && <p className="mt-1 whitespace-pre-wrap text-sm text-text">{post.content}</p>}

        {post.imageUrl && (
          <img src={resolveAssetUrl(post.imageUrl)} alt="" className="mt-3 max-h-96 w-full rounded-xl object-cover" />
        )}

        {post.type === 'MANUAL' && post.game && (
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-border p-2">
            {post.game.coverUrl && (
              <img src={post.game.coverUrl} alt={post.game.title} className="h-12 w-12 rounded-lg object-cover" />
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold">{post.game.title}</p>
              {post.game.genres && <p className="truncate text-xs text-muted">{post.game.genres}</p>}
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-4 text-sm text-muted">
        <button
          onClick={() => likeMutation.mutate()}
          disabled={likeMutation.isPending}
          className={`flex items-center gap-1 transition-colors ${
            post.likedByMe ? 'text-accent' : 'hover:text-text'
          }`}
        >
          {post.likedByMe ? <IconHeartFilled size={18} /> : <IconHeart size={18} />}
          {post.likesCount}
        </button>

        <button
          onClick={() => setShowComments((value) => !value)}
          className="flex items-center gap-1 transition-colors hover:text-text"
        >
          <IconMessageCircle size={18} />
          {post.commentsCount}
        </button>
      </div>

      {showComments && (
        <div className="mt-4 border-t border-border pt-4">
          {commentsQuery.isLoading && <p className="text-sm text-muted">Carregando comentários...</p>}

          <ul className="flex flex-col gap-3">
            {commentsQuery.data?.map((comment) => (
              <li key={comment.id} className="flex gap-2">
                <Avatar username={comment.author.username} avatarUrl={comment.author.avatarUrl} size={28} />
                <div>
                  <p className="text-sm">
                    <span className="font-medium">{comment.author.username}</span>{' '}
                    <span className="text-text">{comment.content}</span>
                  </p>
                  <span className="text-xs text-muted">{formatRelativeTime(comment.createdAt)}</span>
                </div>
              </li>
            ))}
          </ul>

          <form onSubmit={handleAddComment} className="mt-3 flex gap-2">
            <input
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="Escreva um comentário..."
              className="flex-1 rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text outline-none transition-colors focus:border-accent"
            />
            <button
              type="submit"
              disabled={addCommentMutation.isPending || !commentText.trim()}
              className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-accent-contrast transition-opacity disabled:opacity-60"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </article>
  )
}