const API_URL = import.meta.env.VITE_API_URL as string

export function resolveAssetUrl(url: string | null | undefined): string | undefined {
  if (!url) {
    return undefined
  }
  const uploadsMatch = url.match(/\/uploads\/.+/)
  if (uploadsMatch) {
    return `${API_URL}${uploadsMatch[0]}`
  }

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  return `${API_URL}${url}`
}