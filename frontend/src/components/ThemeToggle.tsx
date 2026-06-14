import { IconMoon, IconSun } from '@tabler/icons-react'
import { useTheme } from '../hooks/useTheme'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      aria-label="Alternar tema"
      className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted hover:text-text transition-colors"
    >
      {theme === 'dark' ? <IconMoon size={16} /> : <IconSun size={16} />}
    </button>
  )
}