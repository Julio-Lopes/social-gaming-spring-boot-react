import { render, screen } from '@testing-library/react'
import { Avatar } from '../Avatar'

// Mock do resolveAssetUrl para retornar a URL como está nos testes
jest.mock('../../utils/resolveAssetUrl', () => ({
  resolveAssetUrl: (url: string | null | undefined) => url ?? undefined,
}))

describe('Avatar', () => {
  it('renderiza a imagem quando avatarUrl está presente', () => {
    render(<Avatar username="julio1" avatarUrl="http://example.com/avatar.png" size={40} />)
    const img = screen.getByRole('img', { name: 'julio1' })
    expect(img).toBeInTheDocument()
    expect(img).toHaveAttribute('src', 'http://example.com/avatar.png')
  })

  it('renderiza fallback com inicial quando avatarUrl é null', () => {
    render(<Avatar username="julio1" avatarUrl={null} size={40} />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('J')).toBeInTheDocument()
  })

  it('renderiza fallback com inicial quando avatarUrl é undefined', () => {
    render(<Avatar username="ana" />)
    expect(screen.getByText('A')).toBeInTheDocument()
  })

  it('usa tamanho padrão de 40px quando size não informado', () => {
    render(<Avatar username="julio1" />)
    const div = screen.getByText('J').closest('div')
    expect(div).toHaveStyle({ width: '40px', height: '40px' })
  })

  it('usa tamanho personalizado quando size informado', () => {
    render(<Avatar username="julio1" size={64} />)
    const div = screen.getByText('J').closest('div')
    expect(div).toHaveStyle({ width: '64px', height: '64px' })
  })

  it('exibe a inicial em maiúsculo', () => {
    render(<Avatar username="pedro" />)
    expect(screen.getByText('P')).toBeInTheDocument()
  })
})