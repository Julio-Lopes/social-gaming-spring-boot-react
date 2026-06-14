import { resolveAssetUrl } from '../utils/resolveAssetUrl'

interface AvatarProps {
  username: string
  avatarUrl?: string | null
  size?: number
}

export function Avatar({ username, avatarUrl, size = 40 }: AvatarProps) {
  if (avatarUrl) {
    return (
      <img
        src={resolveAssetUrl(avatarUrl)}
        alt={username}
        className="rounded-lg object-cover"
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <div
      className="flex items-center justify-center rounded-lg bg-badge-bg font-display font-bold text-badge-text"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      {username.charAt(0).toUpperCase()}
    </div>
  )
}