import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { PostCard } from '../PostCard'
import type { PostResponse } from '../types'

jest.mock('../../../utils/resolveAssetUrl', () => ({
  resolveAssetUrl: (url: string | null | undefined) => url ?? undefined,
}))
jest.mock('../feedApi', () => ({
  likePost: jest.fn().mockResolvedValue(undefined),
  unlikePost: jest.fn().mockResolvedValue(undefined),
  getComments: jest.fn().mockResolvedValue([]),
  addComment: jest.fn().mockResolvedValue({}),
}))

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
})

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  </MemoryRouter>
)

const buildPost = (overrides: Partial<PostResponse> = {}): PostResponse => ({
  id: '1',
  author: { username: 'julio1', avatarUrl: null },
  type: 'MANUAL',
  activityType: null,
  content: 'Que jogo incrível!',
  imageUrl: null,
  rating: null,
  review: null,
  game: null,
  likesCount: 5,
  commentsCount: 2,
  likedByMe: false,
  createdAt: new Date().toISOString(),
  ...overrides,
})

describe('PostCard', () => {
  beforeEach(() => queryClient.clear())

  it('renderiza o conteúdo do post manual', () => {
    render(<Wrapper><PostCard post={buildPost()} /></Wrapper>)
    expect(screen.getByText('Que jogo incrível!')).toBeInTheDocument()
    expect(screen.getByText('julio1')).toBeInTheDocument()
  })

  it('exibe a contagem de curtidas', () => {
    render(<Wrapper><PostCard post={buildPost({ likesCount: 42 })} /></Wrapper>)
    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('exibe atividade com jogo quando type é ACTIVITY', () => {
    const post = buildPost({
      type: 'ACTIVITY',
      activityType: 'completed',
      content: null,
      game: { rawgId: 1, title: 'Hollow Knight', coverUrl: null, genres: 'Action', releasedAt: null },
    })
    render(<Wrapper><PostCard post={post} /></Wrapper>)
    expect(screen.getByText(/Hollow Knight/)).toBeInTheDocument()
  })

  it('exibe nota quando rating está presente na review', () => {
    const post = buildPost({
      type: 'ACTIVITY',
      activityType: 'rated',
      rating: 9,
      review: 'Masterpiece absoluto.',
      game: { rawgId: 1, title: 'Hollow Knight', coverUrl: null, genres: 'Action', releasedAt: null },
    })
    render(<Wrapper><PostCard post={post} /></Wrapper>)
    expect(screen.getByText('9')).toBeInTheDocument()
    expect(screen.getByText('Masterpiece absoluto.')).toBeInTheDocument()
  })

  it('botão de comentário é clicável e abre o campo de texto', () => {
    render(<Wrapper><PostCard post={buildPost()} /></Wrapper>)
    const buttons = screen.getAllByRole('button')
    const commentBtn = buttons[1]
    fireEvent.click(commentBtn)
    expect(screen.getByPlaceholderText(/coment/i)).toBeInTheDocument()
  })
})