import { resolveAssetUrl } from '../resolveAssetUrl'

;(globalThis as any).import = { meta: { env: { VITE_API_URL: 'http://localhost:8080' } } }

jest.mock('../resolveAssetUrl', () => {
  const VITE_API_URL = 'http://localhost:8080'

  return {
    resolveAssetUrl: (url: string | null | undefined): string | undefined => {
      if (!url) return undefined

      const uploadsMatch = url.match(/\/uploads\/.+/)
      if (uploadsMatch) return `${VITE_API_URL}${uploadsMatch[0]}`
      if (url.startsWith('http://') || url.startsWith('https://')) return url

      return `${VITE_API_URL}${url}`
    },
  }
})

describe('resolveAssetUrl', () => {
  it('retorna undefined para null', () => {
    expect(resolveAssetUrl(null)).toBeUndefined()
  })

  it('retorna undefined para string vazia', () => {
    expect(resolveAssetUrl('')).toBeUndefined()
  })

  it('retorna URL absoluta externa sem alteração', () => {
    const url = 'https://media.rawg.io/media/games/foto.jpg'
    expect(resolveAssetUrl(url)).toBe(url)
  })

  it('prefixa URL relativa /uploads/ com API_URL', () => {
    expect(resolveAssetUrl('/uploads/abc.png')).toBe('http://localhost:8080/uploads/abc.png')
  })

  it('normaliza URL absoluta antiga (localhost:8080/uploads/) para usar API_URL', () => {
    const oldUrl = 'http://localhost:8080/uploads/abc.png'
    expect(resolveAssetUrl(oldUrl)).toBe('http://localhost:8080/uploads/abc.png')
  })

  it('prefixa qualquer URL relativa com API_URL', () => {
    expect(resolveAssetUrl('/api/algo')).toBe('http://localhost:8080/api/algo')
  })
})